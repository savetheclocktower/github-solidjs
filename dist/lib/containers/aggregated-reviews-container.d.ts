import { JSX } from 'solid-js/jsx-runtime';
import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { FragmentOf } from '../graphql/index';
import { QueryError } from '../views/query-error-view';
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
export interface AggregatedReviewsContainerProps {
    prId: string;
    pullRequest?: FragmentOf<typeof AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST>;
    children(props: {
        errors: QueryError[] | null;
        summaries: RSAPullRequestReview[];
        commentThreads: RCAGroupedCommentsByThread;
        loading: boolean;
    }): JSX.Element;
}
export default function AggregatedReviewsContainer(props: AggregatedReviewsContainerProps): JSX.Element;
