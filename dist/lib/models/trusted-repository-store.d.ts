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
    private writes;
    constructor(configDirPath: string);
    /** Whether `gitDir` is trusted with exactly this config fingerprint. */
    isTrusted(gitDir: string, fingerprint: string): Promise<boolean>;
    /** Trust `gitDir` with this fingerprint, replacing any earlier entry. */
    trust(gitDir: string, fingerprint: string): Promise<void>;
    /** Remove any trust for `gitDir`. A no-op if it wasn't trusted. */
    revoke(gitDir: string): Promise<void>;
    /**
     * Returns a list of every trusted repository (as for a settings view).
     */
    list(): Promise<TrustedRepository[]>;
    private update;
    private read;
    private write;
}
