import { Disposable } from 'atom';
import { SimpleMergeConflictItem } from '../models/repository-states/state';
interface MergeConflictListItemViewProps {
    mergeConflict: SimpleMergeConflictItem;
    selected: boolean;
    remainingConflicts?: number;
    registerItemElement(item: SimpleMergeConflictItem, element: HTMLDivElement): Disposable;
    onDoubleClick(event: MouseEvent): unknown;
    onContextMenu(event: MouseEvent): unknown;
    onMouseDown(event: MouseEvent): unknown;
    onMouseMove(event: MouseEvent): unknown;
}
export default function MergeConflictListItemView(props: MergeConflictListItemViewProps): import("solid-js").JSX.Element;
export {};
