import Repository from '../repository';
import State, { GitMethodOptions } from './state';
/**
 * Git is asynchronously initializing a new repository in this working
 * directory.
 */
export default class Initializing extends State {
    options: GitMethodOptions['init'];
    constructor(repository: Repository, options?: GitMethodOptions['init']);
    start(): Promise<void>;
    showGitTabLoading(): boolean;
    directInit(_workdir: string, options?: GitMethodOptions['init']): Promise<void>;
}
