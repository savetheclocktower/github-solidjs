'use strict';

var crypto = require('crypto');
var fs = require('fs');
var path = require('path');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

const FILE_VERSION = 1;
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
class TrustedRepositoryStore {
  constructor(configDirPath) {
    this.writes = Promise.resolve();
    this.filePath = path__namespace.join(configDirPath, 'github', 'trusted-repositories.json');
  }
  /** Whether `gitDir` is trusted with exactly this config fingerprint. */
  async isTrusted(gitDir, fingerprint) {
    try {
      const key = await canonicalize(gitDir);
      if (!key) return false;
      const {
        repositories
      } = await this.read();
      return repositories.some(r => r.gitDir === key && r.fingerprint === fingerprint);
    } catch (err) {
      console.warn('[TrustedRepositoryStore] Could not check trust', err);
      return false;
    }
  }
  /** Trust `gitDir` with this fingerprint, replacing any earlier entry. */
  trust(gitDir, fingerprint) {
    return this.update(async repositories => {
      const key = await canonicalize(gitDir);
      if (!key) throw new Error(`Cannot trust ${gitDir}: it does not exist`);
      return [...repositories.filter(r => r.gitDir !== key), {
        gitDir: key,
        fingerprint,
        trustedAt: new Date().toISOString()
      }];
    });
  }
  /** Remove any trust for `gitDir`. A no-op if it wasn't trusted. */
  revoke(gitDir) {
    return this.update(async repositories => {
      // The directory may be gone; fall back to the path as given.
      const key = (await canonicalize(gitDir)) ?? path__namespace.resolve(gitDir);
      return repositories.filter(r => r.gitDir !== key);
    });
  }
  /**
   * Returns a list of every trusted repository (as for a settings view).
   */
  async list() {
    return (await this.read()).repositories;
  }
  update(change) {
    const run = async () => {
      // Read just before writing, to keep the cross-window race short.
      const current = await this.read();
      if (current.status === 'newer') {
        throw new Error(`${this.filePath} was written by a newer version of the package`);
      }
      if (current.status === 'corrupt') {
        // Keep the unreadable file for inspection instead of discarding it.
        await fs.promises.rename(this.filePath, `${this.filePath}.corrupt`);
      }
      const repositories = await change(current.repositories);
      await this.write({
        version: FILE_VERSION,
        repositories
      });
    };
    const result = this.writes.then(run);
    this.writes = result.catch(() => {});
    return result;
  }
  async read() {
    let text;
    try {
      text = await fs.promises.readFile(this.filePath, 'utf8');
    } catch (err) {
      if (err.code === 'ENOENT') {
        return {
          status: 'missing',
          repositories: []
        };
      }
      throw err;
    }
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return {
        status: 'corrupt',
        repositories: []
      };
    }
    if (isObject(data) && typeof data.version === 'number') {
      if (data.version > FILE_VERSION) {
        return {
          status: 'newer',
          repositories: []
        };
      }
      if (data.version === FILE_VERSION && Array.isArray(data.repositories) && data.repositories.every(isTrustedRepository)) {
        return {
          status: 'ok',
          repositories: data.repositories
        };
      }
    }
    return {
      status: 'corrupt',
      repositories: []
    };
  }
  async write(data) {
    await fs.promises.mkdir(path__namespace.dirname(this.filePath), {
      recursive: true
    });
    const tmp = `${this.filePath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    try {
      const handle = await fs.promises.open(tmp, 'w', 0o600);
      try {
        await handle.writeFile(JSON.stringify(data, null, 2) + '\n', 'utf8');
        // Flush before the rename, so a crash can't leave a renamed but
        // empty file.
        await handle.sync();
      } finally {
        await handle.close();
      }
      await fs.promises.rename(tmp, this.filePath);
    } catch (err) {
      await fs.promises.rm(tmp, {
        force: true
      });
      throw err;
    }
  }
}
/** Resolve symlinks, so that no other path can match an entry. */
async function canonicalize(p) {
  try {
    return await fs.promises.realpath(path__namespace.resolve(p));
  } catch {
    return null;
  }
}
function isObject(value) {
  return typeof value === 'object' && value !== null;
}
function isTrustedRepository(value) {
  return isObject(value) && typeof value.gitDir === 'string' && typeof value.fingerprint === 'string' && typeof value.trustedAt === 'string';
}

module.exports = TrustedRepositoryStore;
