import { Diff } from 'what-the-diff';
import MultiFilePatch from './multi-file-patch';
import { RenderStatus } from './patch';
import PatchBuffer from './patch-buffer';
export type BuildFilePatchOptions = {
    largeDiffThreshold: number;
    renderStatusOverrides: Record<string, RenderStatus>;
    patchBuffer: PatchBuffer | null;
    preserveOriginal: boolean;
    removed: Set<string>;
};
export declare const DEFAULT_OPTIONS: BuildFilePatchOptions;
export declare function buildFilePatch(diffs: Diff[], options: Partial<BuildFilePatchOptions>): MultiFilePatch;
export declare function buildMultiFilePatch(diffs: Diff[], options?: Partial<BuildFilePatchOptions>): MultiFilePatch;
