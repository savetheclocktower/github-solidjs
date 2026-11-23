import GitShellOutStrategy, { GitShellOutStrategyOptions } from './git-shell-out-strategy';
/**
 * The composite returned by `CompositeGitStrategy.create`: it forwards each
 * method to the first strategy that implements it, and `getImplementers`
 * returns all of them.
 */
export type GitStrategy = GitShellOutStrategy & {
    getImplementers(): GitShellOutStrategy[];
};
type GitStrategyOptions = GitShellOutStrategyOptions;
declare const CompositeGitStrategy: {
    create(workingDir: string | null, options?: GitStrategyOptions): GitStrategy;
};
export default CompositeGitStrategy;
