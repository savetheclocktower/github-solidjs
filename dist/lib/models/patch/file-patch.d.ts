import { Marker, TextBuffer } from 'atom';
import { Emitter } from 'atom';
import { Diff } from 'what-the-diff';
import { AbstractFile } from './file';
import Patch, { AbstractPatch, InspectOptions, RenderStatus } from './patch';
import PatchBuffer from './patch-buffer';
type FilePatchOptions = {
    oldFile: AbstractFile;
    newFile: AbstractFile;
    patch: AbstractPatch;
};
export default class FilePatch {
    static createNull(): FilePatch;
    static createHiddenFilePatch(oldFile: AbstractFile, newFile: AbstractFile, marker: Marker, renderStatus: RenderStatus, showFn: () => {
        patch: Patch;
        patchBuffer: PatchBuffer;
    }): FilePatch;
    oldFile: AbstractFile;
    newFile: AbstractFile;
    patch: AbstractPatch;
    rawPatches: {
        content: Diff;
        mode?: Diff;
    } | null;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    constructor(oldFile: AbstractFile, newFile: AbstractFile, patch: AbstractPatch, rawPatches?: {
        content: Diff;
        mode?: Diff;
    } | null);
    isPresent(): boolean;
    getRenderStatus(): RenderStatus;
    getOldFile(): AbstractFile;
    getNewFile(): AbstractFile;
    getRawContentPatch(): Diff;
    getPatch(): AbstractPatch;
    getMarker(): Marker;
    getStartRange(): import("atom").Range;
    getOldPath(): string | null;
    getNewPath(): string | null;
    getOldMode(): string | null;
    getNewMode(): string | null;
    getOldSymlink(): string | null;
    getNewSymlink(): string | null;
    getFirstChangeRange(): import("atom").Range;
    getMaxLineNumberWidth(): number;
    containsRow(row: number): boolean;
    didChangeExecutableMode(): boolean;
    hasSymlink(): boolean;
    hasTypechange(): boolean;
    getPath(): string | null;
    getStatus(): string | null;
    getHunks(): import("./hunk").default[];
    updateMarkers(map: Map<Marker, Marker>): void;
    triggerCollapseIn(patchBuffer: PatchBuffer, { before, after }: {
        before: Marker[];
        after: Marker[];
    }): boolean;
    triggerExpandIn(patchBuffer: PatchBuffer, { before, after }: {
        before: Marker[];
        after: Marker[];
    }): boolean;
    didChangeRenderStatus(): void;
    onDidChangeRenderStatus(callback: (filePatch: FilePatch) => unknown): import("atom").Disposable;
    clone(opts?: Partial<FilePatchOptions>): FilePatch;
    getStartingMarkers(): Marker[];
    getEndingMarkers(): Marker[];
    buildStagePatchForLines(originalBuffer: TextBuffer, nextPatchBuffer: PatchBuffer, selectedLineSet: Set<number>): FilePatch;
    buildUnstagePatchForLines(originalBuffer: TextBuffer, nextPatchBuffer: PatchBuffer, selectedLineSet: Set<number>): FilePatch;
    toStringIn(buffer: TextBuffer): string;
    /**
     * Construct a String containing diagnostic information about the internal
     * state of this FilePatch.
     */
    inspect(opts?: InspectOptions): string;
    getHeaderString(): string;
}
export {};
