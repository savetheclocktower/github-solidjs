import Repository from '../repository';
import Untrusted from './untrusted';
/**
 * The working directory holds a Git repository, but Git refuses to work in it
 * because another user owns it and it isn't listed in the `safe.directory`
 * setting. (See pulsar-edit/github#28.)
 *
 * Trusting it adds it to `safe.directory` in the user's global Git config.
 */
export default class UntrustedOwner extends Untrusted {
    /** The repository's path as Git reported it. */
    unsafePath: string;
    constructor(repository: Repository, unsafePath: string);
    getUnsafePath(): string;
    getUnsafeRisk(): {
        summary: string;
        detail: string;
    };
    protected recordTrust(): Promise<void>;
}
