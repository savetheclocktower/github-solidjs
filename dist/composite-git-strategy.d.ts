import GitShellOutStrategy from './git-shell-out-strategy';
export type GitStrategy = GitShellOutStrategy;
declare const CompositeGitStrategy: {
    create(workingDir: any, options?: {}): GitShellOutStrategy;
};
export default CompositeGitStrategy;
