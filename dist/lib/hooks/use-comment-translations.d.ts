import { Accessor } from 'solid-js';
import { type CommentTranslations, type TranslationFunctions } from '../models/comment-position';
import type MultiFilePatch from '../models/patch/multi-file-patch';
import type Repository from '../models/repository';
import type { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
interface UseCommentTranslationsParams {
    localRepository: Accessor<Repository>;
    /** The pull request's patch. */
    multiFilePatch: Accessor<MultiFilePatch>;
    commentThreads: Accessor<RCAGroupedCommentsByThread>;
    /** The pull request's head commit: local files are diffed against it. */
    prCommitSha: Accessor<string>;
    /** For tests. */
    translationFunctions?: TranslationFunctions;
}
/**
 * Where each review comment lands in the local copy of its file. Returns
 * `null` until the local diffs have been read the first time.
 *
 * Recomputes when the threads, the patch, the PR's head, or the local
 * repository change. A file whose placements are unchanged keeps its previous
 * bundle object, so components keyed on it aren't rebuilt.
 */
export declare function useCommentTranslations(params: UseCommentTranslationsParams): Accessor<CommentTranslations | null>;
export {};
