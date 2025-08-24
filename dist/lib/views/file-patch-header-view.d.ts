import { TooltipManager } from 'atom';
interface FilePatchHeaderViewProps {
    relPath: string;
    newPath?: string;
    stagingStatus: 'unstaged' | 'staged';
    isPartiallyStaged?: boolean;
    hasUndoHistory?: boolean;
    hasMultipleFileSelections?: boolean;
    tooltips: TooltipManager;
    undoLastDiscard(): unknown;
    diveIntoMirrorPatch(): unknown;
    openFile(event: MouseEvent): unknown;
    toggleFile(event: MouseEvent): unknown;
    itemType: string;
    isCollapsed: boolean;
    triggerExpand(): unknown;
    triggerCollapse(): unknown;
}
export default function FilePatchHeaderView(props: FilePatchHeaderViewProps): import("solid-js").JSX.Element;
export {};
