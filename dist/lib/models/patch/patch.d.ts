import { Marker, Range, TextBuffer } from 'atom';
import Hunk from './hunk';
import PatchBuffer from './patch-buffer';
export type InspectOptions = {
    indent?: number;
};
export interface AbstractPatch {
    getStatus(): string | null;
    getMarker(): Marker;
    getRange(): Range;
    getRenderStatus(): RenderStatus;
    getStartRange(): Range;
    getHunks(): Hunk[];
    getChangedLineCount(): number;
    containsRow(row: number): boolean;
    getMaxLineNumberWidth(): number;
    clone(options?: Partial<PatchConstructorOptions>): AbstractPatch;
    getStartingMarkers(): Marker[];
    getEndingMarkers(): Marker[];
    buildStagePatchForLines(originalBuffer: TextBuffer, nextPatchBuffer: PatchBuffer, rowSet: Set<number>): AbstractPatch;
    buildUnstagePatchForLines(originalBuffer: TextBuffer, nextPatchBuffer: PatchBuffer, rowSet: Set<number>): AbstractPatch;
    getFirstChangeRange(): Range;
    updateMarkers(map: Map<Marker, Marker>): void;
    isPresent(): boolean;
    toStringIn(buffer: TextBuffer): string;
    inspect(opts?: InspectOptions): string;
}
export interface RenderStatus {
    toString(): string;
    isVisible(): boolean;
    isExpandable(): boolean;
}
export declare const EXPANDED: {
    toString(): string;
    isVisible(): true;
    isExpandable(): false;
};
export declare const COLLAPSED: {
    toString(): string;
    isVisible(): false;
    isExpandable(): true;
};
export declare const DEFERRED: {
    toString(): string;
    isVisible(): false;
    isExpandable(): true;
};
export declare const REMOVED: {
    toString(): string;
    isVisible(): false;
    isExpandable(): false;
};
type PatchConstructorOptions = {
    status: string | null;
    hunks: Hunk[];
    marker: Marker;
    renderStatus?: RenderStatus | null;
};
export default class Patch implements AbstractPatch {
    static layerName: "patch";
    marker: Marker;
    hunks: Hunk[];
    status: string | null;
    renderStatus: RenderStatus | null;
    changedLineCount: number;
    static createNull(): AbstractPatch;
    static createHiddenPatch(marker: Marker, renderStatus: RenderStatus, showFn: () => {
        patch: AbstractPatch;
        patchBuffer: PatchBuffer;
    }): HiddenPatch;
    constructor({ status, hunks, marker }: PatchConstructorOptions);
    getStatus(): string | null;
    getMarker(): Marker;
    getRange(): Range;
    getStartRange(): Range;
    getHunks(): Hunk[];
    getChangedLineCount(): number;
    containsRow(row: number): boolean;
    destroyMarkers(): void;
    updateMarkers(map: Map<Marker, Marker>): void;
    getMaxLineNumberWidth(): number;
    clone(opts?: Partial<PatchConstructorOptions>): Patch;
    getStartingMarkers(): Marker[];
    getEndingMarkers(): Marker[];
    buildStagePatchForLines(originalBuffer: TextBuffer, nextPatchBuffer: PatchBuffer, rowSet: Set<number>): Patch;
    buildUnstagePatchForLines(originalBuffer: TextBuffer, nextPatchBuffer: PatchBuffer, rowSet: Set<number>): Patch;
    getFirstChangeRange(): Range;
    toStringIn(buffer: TextBuffer): string;
    inspect(opts?: {}): string;
    isPresent(): boolean;
    getRenderStatus(): RenderStatus;
}
export declare class HiddenPatch extends Patch implements AbstractPatch {
    renderStatus: RenderStatus;
    show: () => {
        patch: AbstractPatch;
        patchBuffer: PatchBuffer;
    };
    constructor(marker: Marker, renderStatus: RenderStatus, showFn: () => {
        patch: AbstractPatch;
        patchBuffer: PatchBuffer;
    });
    getInsertionPoint(): import("atom").Point;
    getRenderStatus(): RenderStatus;
    inspect(opts?: {}): string;
}
export {};
