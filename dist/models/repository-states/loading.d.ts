import State from './state';
/**
 * Initial state to be used when it's uncertain whether or not a git repository
 * is present in a working directory.
 *
 * If it is a git repository, transition to `Present`; otherwise transition to
 * `Empty`.
 */
export default class Loading extends State {
    start(): Promise<void>;
    isLoading(): boolean;
    init(): Promise<void>;
    clone(remoteUrl: any): Promise<void>;
    showGitTabLoading(): boolean;
    directResolveDotGitDir(): Promise<string | null>;
    directGetConfig(key: any, options: any): Promise<string | null>;
    directGetBlobContents(sha: any): Promise<string>;
}
