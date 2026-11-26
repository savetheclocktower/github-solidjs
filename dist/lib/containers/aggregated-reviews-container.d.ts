import { Accessor } from 'solid-js';
import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import type { QueryError } from '../views/query-error-view';
/**
 * The first page of a pull request's reviews and review threads. Parent queries
 * spread this; `useAggregatedReviews` itself only needs the PR's `id` and
 * `url`, and fetches every page on its own.
 */
export declare const AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    id: string;
    url: string;
    reviews: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: ({
            cursor: string;
            node: {
                id: string;
                body: string;
                bodyHTML: string;
                state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
                submittedAt: string | null;
                lastEditedAt: string | null;
                url: string;
                author: {
                    __typename?: "Bot" | undefined;
                    login: string;
                    avatarUrl: string;
                    url: string;
                } | {
                    __typename?: "Mannequin" | undefined;
                    login: string;
                    avatarUrl: string;
                    url: string;
                } | {
                    __typename?: "Organization" | undefined;
                    login: string;
                    avatarUrl: string;
                    url: string;
                } | {
                    __typename?: "User" | undefined;
                    login: string;
                    avatarUrl: string;
                    url: string;
                } | {
                    __typename?: "EnterpriseUserAccount" | undefined;
                    login: string;
                    avatarUrl: string;
                    url: string;
                } | null;
                viewerCanUpdate: boolean;
                authorAssociation: "COLLABORATOR" | "CONTRIBUTOR" | "FIRST_TIMER" | "FIRST_TIME_CONTRIBUTOR" | "MANNEQUIN" | "MEMBER" | "NONE" | "OWNER";
                __typename?: "PullRequestReview" | undefined;
                reactionGroups: {
                    content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                    viewerHasReacted: boolean;
                    reactors: {
                        totalCount: number;
                    };
                }[] | null;
                viewerCanReact: boolean;
            } | null;
        } | null)[] | null;
    } | null;
    __typename: "PullRequest";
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
    fragment: "aggregatedReviewsContainer_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
export interface AggregatedReviews {
    /** Every review, oldest first. */
    summaries: Accessor<RSAPullRequestReview[]>;
    /** Every review thread, with all of its comments. */
    commentThreads: Accessor<RCAGroupedCommentsByThread>;
    /** Errors from any level of fetching. */
    errors: Accessor<QueryError[]>;
    /** True until every page of everything has arrived. */
    loading: Accessor<boolean>;
    /** Refetches everything; resolves when the refetch is done. */
    refetch(): Promise<void>;
}
/**
 * All of a pull request's reviews, review threads, and each thread's comments.
 *
 * GitHub paginates each of these separately, so there's one infinite query for
 * the reviews, one for the threads, and one *per thread* for its comments.
 * Every level updates in place as pages arrive: a thread's comments query is
 * created when the thread first appears and disposed when it goes away, and
 * nothing else is rebuilt.
 *
 * Everything is keyed under `KEYS.reviewAll(prId)`, which review mutations
 * invalidate.
 */
export declare function useAggregatedReviews(pullRequest: Accessor<{
    id: string;
    url: string;
}>): AggregatedReviews;
