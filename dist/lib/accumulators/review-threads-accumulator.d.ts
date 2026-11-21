import { Disposable } from 'atom';
import { JSX } from 'solid-js/jsx-runtime';
import { FragmentOf, ResultOf } from '../graphql/index';
import { NonNullableList } from '../types/util';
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
                resolvedBy: ({
                    login: string;
                } & {
                    login: string;
                }) | null;
                viewerCanResolve: boolean;
                viewerCanUnresolve: boolean;
                __typename: "PullRequestReviewThread";
                diffSide: "LEFT" | "RIGHT";
                line: number | null;
                startLine: number | null;
                originalLine: number | null;
                comments: {
                    pageInfo: {
                        hasNextPage: boolean;
                        endCursor: string | null;
                    };
                    edges: ({
                        cursor: string;
                        node: {
                            id: string;
                            author: {
                                __typename?: "Bot" | undefined;
                                avatarUrl: string;
                                login: string;
                                url: string;
                            } | {
                                __typename?: "EnterpriseUserAccount" | undefined;
                                avatarUrl: string;
                                login: string;
                                url: string;
                            } | {
                                __typename?: "Mannequin" | undefined;
                                avatarUrl: string;
                                login: string;
                                url: string;
                            } | {
                                __typename?: "Organization" | undefined;
                                avatarUrl: string;
                                login: string;
                                url: string;
                            } | {
                                __typename?: "User" | undefined;
                                avatarUrl: string;
                                login: string;
                                url: string;
                            } | null;
                            bodyHTML: string;
                            body: string;
                            isMinimized: boolean;
                            state: "PENDING" | "SUBMITTED";
                            viewerCanReact: boolean;
                            viewerCanUpdate: boolean;
                            path: string;
                            position: number | null;
                            createdAt: string;
                            lastEditedAt: string | null;
                            url: string;
                            authorAssociation: "COLLABORATOR" | "CONTRIBUTOR" | "FIRST_TIMER" | "FIRST_TIME_CONTRIBUTOR" | "MANNEQUIN" | "MEMBER" | "NONE" | "OWNER";
                            line: number | null;
                            originalLine: number | null;
                            startLine: number | null;
                            originalStartLine: number | null;
                            outdated: boolean;
                            __typename?: "PullRequestReviewComment" | undefined;
                            reactionGroups: {
                                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                                viewerHasReacted: boolean;
                                reactors: {
                                    totalCount: number;
                                };
                            }[] | null;
                        } | null;
                    } | null)[] | null;
                };
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "reviewThreadsAccumulator_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
export type RCAReviewThread = NonNullable<NonNullableList<ResultOf<typeof REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST>['reviewThreads']['edges']>[number]['node']>;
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
