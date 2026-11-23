import type { CommentTranslations } from '../models/comment-position';
import { Endpoint } from '../models/endpoint';
import type { AssociatedPullRequest, CommentDecorationsContainerData } from '../containers/comment-decorations-container';
import type { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
export interface CommentDecorationsControllerProps {
    endpoint: Endpoint;
    /** The pull request's base repository. */
    owner: string;
    repo: string;
    pullRequest: AssociatedPullRequest;
    repoData: CommentDecorationsContainerData;
    commentThreads: RCAGroupedCommentsByThread;
    commentTranslations: CommentTranslations;
}
/** One thread, as the per-editor controller needs it. */
export interface EditorThread {
    threadID: string;
    rootCommentID: string;
    rootComment: {
        position: number | null;
        line: number | null;
    };
    diffSide: 'LEFT' | 'RIGHT';
    /** Key into `commentTranslations`. */
    nativeRelPath: string;
}
export default function CommentDecorationsController(props: CommentDecorationsControllerProps): import("solid-js").JSX.Element;
