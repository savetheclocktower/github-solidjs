import { Disposable } from 'atom';
import { AbstractAuthor } from '../models/author';
import { DidChangeContextEvent } from '../models/workdir-context-pool';
interface GitTabHeaderControllerProps {
    getCommitter(): Promise<AbstractAuthor>;
    currentWorkDir?: string;
    getCurrentWorkDirs(): Iterable<string> | Promise<Iterable<string>>;
    changeWorkingDirectory(nextWorkDir: string | null): void | Promise<void>;
    contextLocked: boolean;
    setContextLock(workdir: string | null, newContextLock: boolean | null): void | Promise<void>;
    onDidClickAvatar: (event: MouseEvent) => unknown;
    onDidChangeWorkDirs: (callback: (event: DidChangeContextEvent) => unknown) => Disposable;
    onDidUpdateRepo: (callback: () => unknown) => Disposable;
}
export default function GitTabHeaderController(props: GitTabHeaderControllerProps): import("solid-js").JSX.Element;
export {};
