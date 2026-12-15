import { randomBytes } from 'crypto';
import { promises as fs } from 'fs';
import * as path from 'path';

/** A repository the user has allowed the package to run git in. */
export interface TrustedRepository {
  /** Canonical (`realpath`) path of the repository's git directory. */
  gitDir: string;
  /**
   * Opaque digest of the repository's command-running config, computed by
   * the caller. Trust holds only while the config still produces it.
   */
  fingerprint: string;
  /** When trust was granted (ISO 8601). For display only. */
  trustedAt: string;
}

const FILE_VERSION = 1;

interface TrustFile {
  version: typeof FILE_VERSION;
  repositories: TrustedRepository[];
}

type ReadResult =
  | { status: 'ok' | 'missing'; repositories: TrustedRepository[] }
  | { status: 'corrupt' | 'newer'; repositories: [] };

/**
 * Reads and writes the list of repositories the user has trusted.
 *
 * The list lives in its own file under the config directory, not in
 * `atom.config`: a project specification (or a package) can overlay config
 * values from the folder being opened, and that folder is exactly what we
 * don't trust yet. Nothing in an opened project can reach this file.
 *
 * Fails closed: a file that's unreadable, unparseable or from a newer
 * version of the package counts as empty.
 *
 * Nothing is cached. Every check reads the file, so a grant made in one
 * window holds in every other at its next check. Writes replace the file
 * atomically (temp file, then rename), so a reader never sees a partial
 * file and a crash can't leave one behind. Writes from one window run one
 * at a time; two windows writing at the same moment can still lose one
 * update, which costs the user a repeated prompt and nothing else.
 */
export default class TrustedRepositoryStore {
  readonly filePath: string;
  private writes: Promise<void> = Promise.resolve();

  constructor(configDirPath: string) {
    this.filePath = path.join(
      configDirPath,
      'github',
      'trusted-repositories.json'
    );
  }

  /** Whether `gitDir` is trusted with exactly this config fingerprint. */
  async isTrusted(gitDir: string, fingerprint: string): Promise<boolean> {
    try {
      const key = await canonicalize(gitDir);
      if (!key) return false;
      const { repositories } = await this.read();
      return repositories.some(
        (r) => r.gitDir === key && r.fingerprint === fingerprint
      );
    } catch (err) {
      console.warn('[TrustedRepositoryStore] Could not check trust', err);
      return false;
    }
  }

  /** Trust `gitDir` with this fingerprint, replacing any earlier entry. */
  trust(gitDir: string, fingerprint: string): Promise<void> {
    return this.update(async (repositories) => {
      const key = await canonicalize(gitDir);
      if (!key) throw new Error(`Cannot trust ${gitDir}: it does not exist`);
      return [
        ...repositories.filter((r) => r.gitDir !== key),
        { gitDir: key, fingerprint, trustedAt: new Date().toISOString() }
      ];
    });
  }

  /** Remove any trust for `gitDir`. A no-op if it wasn't trusted. */
  revoke(gitDir: string): Promise<void> {
    return this.update(async (repositories) => {
      // The directory may be gone; fall back to the path as given.
      const key = (await canonicalize(gitDir)) ?? path.resolve(gitDir);
      return repositories.filter((r) => r.gitDir !== key);
    });
  }

  /**
   * Returns a list of every trusted repository (as for a settings view).
   */
  async list(): Promise<TrustedRepository[]> {
    return (await this.read()).repositories;
  }

  private update(
    change: (current: TrustedRepository[]) => Promise<TrustedRepository[]>
  ): Promise<void> {
    const run = async () => {
      // Read just before writing, to keep the cross-window race short.
      const current = await this.read();
      if (current.status === 'newer') {
        throw new Error(
          `${this.filePath} was written by a newer version of the package`
        );
      }
      if (current.status === 'corrupt') {
        // Keep the unreadable file for inspection instead of discarding it.
        await fs.rename(this.filePath, `${this.filePath}.corrupt`);
      }
      const repositories = await change(current.repositories);
      await this.write({ version: FILE_VERSION, repositories });
    };
    const result = this.writes.then(run);
    this.writes = result.catch(() => {});
    return result;
  }

  private async read(): Promise<ReadResult> {
    let text: string;
    try {
      text = await fs.readFile(this.filePath, 'utf8');
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        return { status: 'missing', repositories: [] };
      }
      throw err;
    }

    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      return { status: 'corrupt', repositories: [] };
    }

    if (isObject(data) && typeof data.version === 'number') {
      if (data.version > FILE_VERSION) {
        return { status: 'newer', repositories: [] };
      }
      if (
        data.version === FILE_VERSION &&
        Array.isArray(data.repositories) &&
        data.repositories.every(isTrustedRepository)
      ) {
        return { status: 'ok', repositories: data.repositories };
      }
    }
    return { status: 'corrupt', repositories: [] };
  }
  private async write(data: TrustFile) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
    try {
      const handle = await fs.open(tmp, 'w', 0o600);
      try {
        await handle.writeFile(JSON.stringify(data, null, 2) + '\n', 'utf8');
        // Flush before the rename, so a crash can't leave a renamed but
        // empty file.
        await handle.sync();
      } finally {
        await handle.close();
      }
      await fs.rename(tmp, this.filePath);
    } catch (err) {
      await fs.rm(tmp, { force: true });
      throw err;
    }
  }
}

/** Resolve symlinks, so that no other path can match an entry. */
async function canonicalize(p: string): Promise<string | null> {
  try {
    return await fs.realpath(path.resolve(p));
  } catch {
    return null;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTrustedRepository(value: unknown): value is TrustedRepository {
  return (
    isObject(value) &&
    typeof value.gitDir === 'string' &&
    typeof value.fingerprint === 'string' &&
    typeof value.trustedAt === 'string'
  );
}
