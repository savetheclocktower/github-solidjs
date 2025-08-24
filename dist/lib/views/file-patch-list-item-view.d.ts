import { Disposable } from 'event-kit';
import { SimpleFilePatch } from '../models/repository';
interface FilePatchListItemViewProps {
    filePatch: SimpleFilePatch;
    registerItemElement(filePatch: SimpleFilePatch, item: unknown): Disposable;
    selected: boolean;
    onDoubleClick(event: MouseEvent): unknown;
    onContextMenu(event: MouseEvent): unknown;
    onMouseDown(event: MouseEvent): unknown;
    onMouseMove(event: MouseEvent): unknown;
}
export default function FilePatchListItemView(rawProps: FilePatchListItemViewProps): import("solid-js").JSX.Element;
export {};
