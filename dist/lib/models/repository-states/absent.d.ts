import State from './state';
/**
 * No working directory is available in the workspace.
 */
export default class Absent extends State {
    isAbsent(): boolean;
    showGitTabInit(): boolean;
    hasDirectory(): boolean;
}
