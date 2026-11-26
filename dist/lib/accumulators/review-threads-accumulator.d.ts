import { Accessor } from 'solid-js';
import { ResultOf } from '../graphql/index';
import { NonNullableList } from '../types/util';
import { QueryError } from '../views/query-error-view';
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
                            } | {
                                __typename?: "EnterpriseUserAccount" | undefined;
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
                            viewerCanDelete: boolean;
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
/**
 * All of a pull request's review threads, fetched page by page until there are
 * no more. (Each thread's comments are paginated separately; see
 * `useReviewComments`.) Keyed under `KEYS.reviewAll(prId)`, so review
 * mutations refetch it.
 */
export declare function useReviewThreads(prId: Accessor<string>, url: Accessor<string>): {
    threads: Accessor<{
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
                    } | {
                        __typename?: "EnterpriseUserAccount" | undefined;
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
                    viewerCanDelete: boolean;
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
    }[]>;
    error: () => QueryError | null;
    /** True until every page has arrived. */
    loading: () => boolean;
};
