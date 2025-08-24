import { SimpleDiff } from '../../git-shell-out-strategy';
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
export declare function buildFilePatch(diffs: SimpleDiff[], options: Partial<BuildFilePatchOptions>): MultiFilePatch;
export declare function buildMultiFilePatch(diffs: SimpleDiff[], options?: Partial<BuildFilePatchOptions>): MultiFilePatch;
