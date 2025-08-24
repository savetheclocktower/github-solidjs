import { AbstractBranch } from './branch';
/**
 * Store and index a set of Branches in a repository.
 */
export default class BranchSet {
    all: AbstractBranch[];
    head: AbstractBranch;
    byUpstreamRef: Map<string, AbstractBranch[]>;
    byPushRef: Map<string, AbstractBranch[]>;
    constructor(all?: never[]);
    add(branch: AbstractBranch): void;
    getNames(): string[];
    /**
     * Return the HEAD branch, or `NULL_BRANCH` if HEAD is not a branch. This can
     * happen if HEAD is unborn (the repository was just initialized) or if HEAD
     * is detached.
     */
    getHeadBranch(): AbstractBranch;
    /**
     * Return an array of {@link Branch}es that would be updated from a given
     * remote ref with a `git pull`. This corresponds with git's notion of an
     * _upstream_ and takes into account the current `branch.remote` setting and
     * `remote.<name>.fetch` refspec.
     */
    getPullTargets(remoteName: string, remoteRefName: string): AbstractBranch[];
    /**
     * Return an array of {@link Branch}es that will update a given remote ref on
     * an unqualified `git push`. This accounts for the current
     * `branch.pushRemote` setting and `remote.<name>.push` refspec.
     */
    getPushSources(remoteName: string, remoteRefName: string): AbstractBranch[];
    inspect(_depth: number, _options: unknown): string;
}
