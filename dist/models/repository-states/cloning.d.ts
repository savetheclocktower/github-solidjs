import State from './state';
import Repository from '../repository';
/**
 * Git is asynchronously cloning a repository into this working directory.
 */
export default class Cloning extends State {
    remoteUrl: string;
    sourceRemoteName: string;
    constructor(repository: Repository, remoteUrl: string, sourceRemoteName: string);
    start(): Promise<void>;
    showGitTabLoading(): boolean;
    directClone(remoteUrl: any, options: any): Promise<string>;
}
