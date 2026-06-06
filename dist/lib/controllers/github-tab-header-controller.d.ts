import { Disposable } from 'atom';
import { AbstractAuthor } from '../models/author';
interface GithubTabHeaderControllerProps {
    user: AbstractAuthor;
    currentWorkDir?: string;
    contextLocked: boolean;
    changeWorkingDirectory(workdir: string): unknown;
    setContextLock(workdir: string, nextLock: boolean): unknown;
    getCurrentWorkDirs(): Iterable<string>;
    onDidChangeWorkDirs(callback: () => unknown): Disposable;
}
export default function GithubTabHeaderController(props: GithubTabHeaderControllerProps): import("solid-js").JSX.Element;
export {};
