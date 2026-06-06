import { Disposable } from 'atom';
import { JSX } from 'solid-js/jsx-runtime';
import { FragmentOf, ResultOf } from '../graphql/index';
import { REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD } from './review-comments-accumulator';
export declare const REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    __typename: "PullRequest";
    url: string;
    reviewThreads: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: ({
            cursor: string;
            node: {
                id: string;
                isResolved: boolean;
                resolvedBy: {
                    login: string;
                } | null;
                viewerCanResolve: boolean;
                viewerCanUnresolve: boolean;
                [$tada.fragmentRefs]: {
                    reviewCommentsAccumulator_reviewThread: "PullRequestReviewThread";
                };
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "reviewThreadsAccumulator_pullRequest";
    on: "PullRequest";
    masked: true;
}>;
type NonNullableList<T> = T extends Array<infer U> ? Array<NonNullable<U>> : never;
export type RCAReviewThread = ResultOf<typeof REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD>;
export type RCAReviewComment = NonNullable<NonNullableList<RCAReviewThread['comments']['edges']>[number]['node']>;
export type RCAGroupedCommentsByThread = Array<{
    thread: RCAReviewThread;
    comments: RCAReviewComment[];
}>;
interface ReviewThreadsAccumulatorProps {
    pullRequest: FragmentOf<typeof REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST>;
    url: string;
    children(bundle: {
        errors: Error[];
        commentThreads: RCAGroupedCommentsByThread;
        loading: boolean;
    }): JSX.Element;
    onDidRefetch(callback: () => unknown): Disposable;
}
export default function ReviewThreadsAccumulator(props: ReviewThreadsAccumulatorProps): JSX.Element;
export {};
