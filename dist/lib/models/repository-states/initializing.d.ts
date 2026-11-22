import State from './state';
/**
 * Git is asynchronously initializing a new repository in this working
 * directory.
 */
export default class Initializing extends State {
    start(): Promise<void>;
    showGitTabLoading(): boolean;
    directInit(_workdir: string): Promise<void>;
}
