import { JSX } from 'solid-js';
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
type CommentTranslationBundle = {
    rawPositions: Set<number>;
    diffToFilePosition: Map<number, number>;
    fileTranslations: null | Map<number, {
        newPosition: number;
    }>;
    digest: string;
};
export type CommentTranslations = Map<string, CommentTranslationBundle>;
export default function CommentPositioningContainer(rawProps: CommentPositioningContainerProps): JSX.Element;
export {};
