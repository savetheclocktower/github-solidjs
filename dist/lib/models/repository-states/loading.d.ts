import State, { GitMethodOptions } from './state';
/**
 * Initial state to be used when it's uncertain whether or not a git repository
 * is present in a working directory.
 *
 * If it is a git repository, transition to `Present` (or to `UntrustedOwner`
 * or `UntrustedConfig`, if Git won't work in it or we shouldn't run Git in it
 * yet); otherwise transition to `Empty`.
 */
export default class Loading extends State {
    start(): Promise<void>;
    isLoading(): boolean;
    /**
     * If the repository's own config can make Git run programs, and the user
     * hasn't trusted exactly these settings, what `UntrustedConfig` needs to
     * know; otherwise `null`.
     */
    private findUntrustedConfig;
    init(options?: GitMethodOptions['init']): Promise<void>;
    clone(remoteUrl: string, sourceRemoteName?: string, signal?: AbortSignal): Promise<void>;
    showGitTabLoading(): boolean;
    directResolveDotGitDir(): Promise<string | null>;
    directGetConfig(key: string, options?: {
        local?: boolean;
    }): Promise<string | null>;
    directGetBlobContents(sha: string): Promise<string>;
}
