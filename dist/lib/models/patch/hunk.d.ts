import { Marker, TextBuffer } from 'atom';
import { LayerName } from './patch-buffer';
import { Region } from './region';
type HunkOptions = {
    oldStartRow: number;
    newStartRow: number;
    oldRowCount: number;
    newRowCount: number;
    sectionHeading: unknown;
    marker: Marker;
    regions: Region[];
};
export default class Hunk {
    static layerName: LayerName;
    oldStartRow: number;
    newStartRow: number;
    oldRowCount: number;
    newRowCount: number;
    sectionHeading: unknown;
    marker: Marker;
    regions: Region[];
    constructor({ oldStartRow, newStartRow, oldRowCount, newRowCount, sectionHeading, marker, regions }: HunkOptions);
    getOldStartRow(): number;
    getNewStartRow(): number;
    getOldRowCount(): number;
    getNewRowCount(): number;
    getHeader(): string;
    getSectionHeading(): unknown;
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
