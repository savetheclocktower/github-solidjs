import { JSX } from 'solid-js';
import { Diff } from 'what-the-diff';
import { diffPositionToFilePosition, translateLinesGivenDiff } from 'whats-my-line';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
interface CommentPositioningContainerProps {
    localRepository: Repository;
    multiFilePatch: MultiFilePatch;
    prCommitSha: string;
    commentThreads: RCAGroupedCommentsByThread;
    children(translationsByFile: CommentTranslations | null): JSX.Element;
    translateLinesGivenDiff?(): unknown;
    diffPositionToFilePosition?(): unknown;
}
/** What the container computes for one file: the values in `CommentTranslations`. */
export type CommentTranslationBundle = Pick<FileTranslation, 'rawPositions' | 'diffToFilePosition' | 'fileTranslations' | 'removed' | 'digest'>;
export type CommentTranslations = Map<string, CommentTranslationBundle>;
export default function CommentPositioningContainer(rawProps: CommentPositioningContainerProps): JSX.Element;
type DiffsByPath = Record<string, Diff[]>;
declare class FileTranslation {
    relPath: string;
    nativeRelPath: string;
    rawPositions: Set<number>;
    resolvedPositions: Set<number>;
    diffToFilePosition: Map<number, number>;
    removed: boolean;
    fileTranslations: ReturnType<typeof translateLinesGivenDiff> | null;
    digest: string | null;
    last: {
        multiFilePatch: MultiFilePatch | null;
        diffs: DiffsByPath | null;
    };
    constructor(relPath: string);
    addCommentThread(thread: RCAGroupedCommentsByThread[number]): void;
    updateIfNecessary(bundle: {
        multiFilePatch: MultiFilePatch;
        diffs: Diff[];
        diffPositionFn: typeof diffPositionToFilePosition;
        translatePositionFn: typeof translateLinesGivenDiff;
    }): void;
}
export {};
