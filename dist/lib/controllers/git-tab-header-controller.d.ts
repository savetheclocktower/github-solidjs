import { Disposable } from 'atom';
import { AbstractAuthor } from '../models/author';
interface GitTabHeaderControllerProps {
    getCommitter(): Promise<AbstractAuthor>;
    currentWorkDir?: string;
    getCurrentWorkDirs(): Promise<Iterable<string>>;
    changeWorkingDirectory(nextWorkDir: string | null): void | Promise<void>;
    contextLocked: boolean;
    setContextLock(workdir: string | null, newContextLock: boolean | null): void | Promise<void>;
    onDidClickAvatar: (event: MouseEvent) => unknown;
    onDidChangeWorkDirs: (callback: (event: Event) => unknown) => Disposable;
    onDidUpdateRepo: (callback: (event: Event) => unknown) => Disposable;
}
export default function GitTabHeaderController(props: GitTabHeaderControllerProps): import("solid-js").JSX.Element;
export {};
