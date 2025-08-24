import { Marker, TextBuffer } from 'atom';
import { LayerName } from './patch-buffer';
import { Region } from './region';
type HunkOptions = {
    oldStartRow: Hunk['oldStartRow'];
    newStartRow: Hunk['newStartRow'];
    oldRowCount: Hunk['oldRowCount'];
    newRowCount: Hunk['newRowCount'];
    sectionHeading: Hunk['sectionHeading'];
    marker: Hunk['marker'];
    regions: Hunk['regions'];
};
export default class Hunk {
    static layerName: LayerName;
    oldStartRow: number;
    newStartRow: number;
    oldRowCount: number;
    newRowCount: number;
    sectionHeading: string;
    marker: Marker;
    regions: Region[];
    constructor({ oldStartRow, newStartRow, oldRowCount, newRowCount, sectionHeading, marker, regions }: HunkOptions);
    getOldStartRow(): number;
    getNewStartRow(): number;
    getOldRowCount(): number;
    getNewRowCount(): number;
    getHeader(): string;
    getSectionHeading(): string;
    getRegions(): Region[];
    getChanges(): Region[];
    getMarker(): Marker;
    getRange(): import("atom").Range;
    getBufferRows(): number[];
    bufferRowCount(): number;
    includesBufferRow(row: number): boolean;
    getOldRowAt(row: number): number | null;
    getNewRowAt(row: number): number | null;
    getMaxLineNumberWidth(): number;
    changedLineCount(): number;
    updateMarkers(map: Map<Marker, Marker>): void;
    destroyMarkers(): void;
    toStringIn(buffer: TextBuffer): string;
    /**
     * Construct a string containing internal diagnostic information.
     */
    inspect(opts?: {}): string;
}
export {};
