import { SimpleDiff, SimpleHunk } from '../../lib/git-shell-out-strategy';
import { BuildFilePatchOptions } from '../../lib/models/patch/builder';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import { RenderStatus } from '../../lib/models/patch/patch';
declare const UNSET: unique symbol;
type Unset = typeof UNSET;
export declare class MultiFilePatchBuilder {
    rawFilePatches: SimpleDiff[];
    renderStatusOverrides: Record<string, RenderStatus>;
    addFilePatch(block?: (fp: FilePatchBuilder) => void): this;
    build(opts?: {}): {
        raw: SimpleDiff[];
        multiFilePatch: MultiFilePatch;
    };
}
export declare class FilePatchBuilder {
    _oldPath: string | null;
    _oldMode: string | null;
    _oldSymlink: string | null;
    _newPath: string | null | Unset;
    _newMode: string | null | Unset;
    _newSymlink: string | null;
    patchBuilder: PatchBuilder;
    setOldFile(block: (fb: FileBuilder) => unknown): this;
    nullOldFile(): this;
    setNewFile(block: (fb: FileBuilder) => unknown): this;
    nullNewFile(): this;
    status(st: string): this;
    renderStatus(rs: RenderStatus): this;
    addHunk(block?: (hb: HunkBuilder) => void): this;
    empty(): this;
    build(opts?: {}): {
        raw: {
            binary: boolean;
            status: string;
            hunks: SimpleHunk[];
            renderStatus: RenderStatus;
            oldPath: string | null;
            oldMode: string | null;
            newPath: string | null;
            newMode: string | null;
        };
        filePatch: import("../../lib/models/patch/file-patch").default;
        renderStatusOverrides: Record<string, RenderStatus>;
    };
}
export declare class FileBuilder {
    _path: string;
    _mode: string;
    _symlink: string | null;
    constructor();
    path(thePath: string): this;
    mode(theMode: string): this;
    executable(): this;
    symlinkTo(destinationPath: string): this;
    build(): {
        path: string;
        mode: string;
        symlink: string | null;
    };
}
declare class PatchBuilder {
    _status: string;
    _renderStatus: RenderStatus;
    rawHunks: SimpleHunk[];
    drift: number;
    explicitlyEmpty: boolean;
    constructor();
    status(st: string): this;
    renderStatus(status: RenderStatus): this;
    addHunk(block?: (hb: HunkBuilder) => void): this;
    empty(): this;
    build(opt?: Partial<BuildFilePatchOptions>): {
        raw: {
            status: string;
            hunks: SimpleHunk[];
            renderStatus: RenderStatus;
        };
        patch: import("../../lib/models/patch/patch").AbstractPatch;
    };
}
export declare class HunkBuilder {
    drift: number;
    oldStartRow: number;
    oldRowCount: number | null;
    newStartRow: number | null;
    newRowCount: number | null;
    sectionHeading: string;
    lines: string[];
    constructor(drift?: number);
    oldRow(rowNumber: number): this;
    unchanged(...lines: string[]): this;
    added(...lines: string[]): this;
    deleted(...lines: string[]): this;
    noNewline(): this;
    build(): {
        raw: {
            oldStartLine: number;
            oldLineCount: number;
            newStartLine: number;
            newLineCount: number;
            heading: string;
            lines: string[];
        };
        hunk: import("../../lib/models/patch/hunk").default;
        drift: number;
    };
}
export declare function multiFilePatchBuilder(): MultiFilePatchBuilder;
export declare function filePatchBuilder(): FilePatchBuilder;
export declare function patchBuilder(): PatchBuilder;
export declare function hunkBuilder(): HunkBuilder;
export {};
