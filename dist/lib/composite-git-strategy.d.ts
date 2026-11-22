import GitShellOutStrategy, { GitShellOutStrategyOptions } from './git-shell-out-strategy';
export type GitStrategy = GitShellOutStrategy;
type GitStrategyOptions = GitShellOutStrategyOptions;
declare const CompositeGitStrategy: {
    create(workingDir: string | null, options?: GitStrategyOptions): GitStrategy;
};
export default CompositeGitStrategy;
