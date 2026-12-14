import State, { GitMethodOptions } from './state';
/**
 * The working directory exists, but contains no git repository yet.
 */
export default class Empty extends State {
    isEmpty(): boolean;
    init(options?: GitMethodOptions['init']): Promise<void>;
    clone(remoteUrl: string, sourceRemoteName: string, signal?: AbortSignal): Promise<void>;
    showGitTabInit(): boolean;
}
