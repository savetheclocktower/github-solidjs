import { Marker, Range } from 'atom';
import { RBTree } from 'bintrees';
import FilePatch from './file-patch';
import Hunk from './hunk';
import PatchBuffer from './patch-buffer';
type MultiFilePatchConstructorOptions = {
    patchBuffer: PatchBuffer;
    filePatches: FilePatch[];
};
type DiffRowOffsetIndex = {
    diffRow: number;
    offset: number;
};
/**
 * A model that represents a group of diffs on various repository files.
 */
export default class MultiFilePatch {
    static createNull(): MultiFilePatch;
    patchBuffer: PatchBuffer;
    filePatches: FilePatch[];
    filePatchesByMarker: Map<Marker, FilePatch>;
    filePatchesByPath: Map<string, FilePatch>;
    hunksByMarker: Map<Marker, Hunk>;
    diffRowOffsetIndices: Map<string, {
        startBufferRow: number;
        index: RBTree<DiffRowOffsetIndex>;
    }>;
    constructor({ patchBuffer, filePatches }: MultiFilePatchConstructorOptions);
    clone(opts?: Partial<MultiFilePatchConstructorOptions>): MultiFilePatch;
    getPatchBuffer(): PatchBuffer;
    getBuffer(): import("atom").TextBuffer;
    getPatchLayer(): import("atom").MarkerLayer;
    getHunkLayer(): import("atom").MarkerLayer;
    getUnchangedLayer(): import("atom").MarkerLayer;
    getAdditionLayer(): import("atom").MarkerLayer;
    getDeletionLayer(): import("atom").MarkerLayer;
    getNoNewlineLayer(): import("atom").MarkerLayer;
    getFilePatches(): FilePatch[];
    getPatchForPath(filePath: string): FilePatch | undefined;
    getPathSet(): Set<string>;
    getFilePatchAt(bufferRow: number): FilePatch | undefined;
    getHunkAt(bufferRow: number): Hunk | undefined;
    getStagePatchForLines(selectedLineSet: Set<number>): MultiFilePatch;
    getStagePatchForHunk(hunk: Hunk): MultiFilePatch;
    getUnstagePatchForLines(selectedLineSet: Set<number>): MultiFilePatch;
    getUnstagePatchForHunk(hunk: Hunk): MultiFilePatch;
    getMaxSelectionIndex(selectedRows: Set<number>): number;
    getSelectionRangeForIndex(selectionIndex: number): Range;
    isDiffRowOffsetIndexEmpty(filePatchPath: string): boolean;
    populateDiffRowOffsetIndices(filePatch: FilePatch): void;
    adoptBuffer(nextPatchBuffer: PatchBuffer): void;
    /**
     * Efficiently locate the {@link FilePatch} instances that contain at least
     * one row from a `Set`.
     */
    getFilePatchesContaining(rowSet: Set<number>): FilePatch[];
    anyPresent(): boolean;
    didAnyChangeExecutableMode(): boolean;
    anyHaveTypechange(): boolean;
    getMaxLineNumberWidth(): number;
    spansMultipleFiles(rows: Iterable<number>): boolean;
    collapseFilePatch(filePatch: FilePatch): void;
    expandFilePatch(filePatch: FilePatch): void;
    getMarkersBefore(filePatchIndex: number): Marker[];
    getMarkersAfter(filePatchIndex: number): Marker[];
    isPatchVisible: (filePatchPath: string) => boolean;
    getBufferRowForDiffPosition: (fileName: string, diffRow: number) => number | null;
    getPreviewPatchBuffer(fileName: string, diffRow: number, maxRowCount: number): PatchBuffer;
    /**
     * Construct an apply-able patch String.
     */
    toString(): string;
    /**
     * Construct a string of diagnostic information useful for debugging.
     */
    inspect(): string;
    isEqual(other: any): boolean;
}
export {};
