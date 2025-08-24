import { AbstractAuthor } from '../models/author';
interface GitTabHeaderViewProps {
    committer: AbstractAuthor;
    workdir: string | null;
    workdirs: Iterable<string>;
    contextLocked: boolean;
    changingWorkDir: boolean;
    changingLock: boolean;
    handleAvatarClick?(event: MouseEvent): unknown;
    handleWorkDirSelect?(event: Event): unknown;
    handleLockToggle?(event: Event): unknown;
}
export default function GitTabHeaderView(props: GitTabHeaderViewProps): import("solid-js").JSX.Element;
export {};
