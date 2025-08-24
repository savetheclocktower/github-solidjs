import Repository from '../repository';
import State from './state';
/**
 * Git is asynchronously cloning a repository into this working directory.
 */
export default class Cloning extends State {
    remoteUrl: string;
    sourceRemoteName: string;
    constructor(repository: Repository, remoteUrl: string, sourceRemoteName: string);
    start(): Promise<void>;
    showGitTabLoading(): boolean;
    directClone(remoteUrl: string, options?: {
        noLocal?: boolean;
        bare?: boolean;
        recursive?: boolean;
        sourceRemoteName?: string;
    }): Promise<string>;
}
