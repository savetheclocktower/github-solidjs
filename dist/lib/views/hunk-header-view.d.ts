import { TextEditorElement } from 'atom';
import Hunk from '../models/patch/hunk';
import { ItemType } from './multi-file-patch-view';
interface HunkHeaderViewProps {
    refTarget: TextEditorElement | undefined;
    hunk: Hunk;
    isSelected: boolean;
    stagingStatus?: 'unstaged' | 'staged';
    selectionMode: 'hunk' | 'line';
    toggleSelectionLabel?: string;
    discardSelectionLabel?: string;
    toggleSelection?(event: MouseEvent): unknown;
    discardSelection?(event: MouseEvent): unknown;
    mouseDown(event: MouseEvent, hunk: Hunk): unknown;
    itemType: ItemType;
}
export default function HunkHeaderView(props: HunkHeaderViewProps): import("solid-js").JSX.Element;
export {};
