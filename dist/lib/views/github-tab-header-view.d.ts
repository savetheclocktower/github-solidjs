import { AbstractAuthor } from '../models/author';
interface GithubTabHeaderViewProps {
    user: AbstractAuthor;
    workdir: string;
    workdirs: Iterable<string>;
    contextLocked: boolean;
    changingWorkDir: boolean;
    changingLock: boolean;
    handleWorkDirChange(event: Event): void;
    handleLockToggle(): void;
}
export default function GithubTabHeaderView(props: GithubTabHeaderViewProps): import("solid-js").JSX.Element;
export {};
