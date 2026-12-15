import type { CommandConfigEntry } from '../command-config';
import Repository from '../repository';
import Untrusted from './untrusted';
export interface UntrustedConfigPayload {
    /** The repository's git directory, as trust is recorded against it. */
    gitDir: string;
    /** Digest of `entries`; see `fingerprintCommandConfig`. */
    fingerprint: string;
    /** The settings that can make Git run a program. */
    entries: CommandConfigEntry[];
}
/**
 * The repository's own config can make Git run programs during the package's
 * routine operations (`core.fsmonitor`, for instance, runs on every `status`),
 * and the user hasn't trusted these settings. Git itself would happily run
 * them; the package won't, because a repository that arrives as an archive or
 * a copied folder brings its config along, chosen by whoever made it.
 *
 * Trusting it records the repository and a fingerprint of these settings in
 * the `TrustedRepositoryStore`. If the settings change, it needs trust again.
 */
export default class UntrustedConfig extends Untrusted {
    payload: UntrustedConfigPayload;
    constructor(repository: Repository, payload: UntrustedConfigPayload);
    getUnsafePath(): string;
    getUnsafeRisk(): {
        summary: string;
        detail: string;
    };
    protected recordTrust(): Promise<void>;
}
