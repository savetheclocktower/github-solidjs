import State from './state';
/**
 * The working directory exists, but contains no git repository yet.
 */
export default class Empty extends State {
    isEmpty(): boolean;
    init(): Promise<void>;
    clone(remoteUrl: string, sourceRemoteName: string, signal?: AbortSignal): Promise<void>;
    showGitTabInit(): boolean;
}
