import { Accessor } from 'solid-js';
import { QueryError } from '../views/query-error-view';
export declare const REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD: import("gql.tada").TadaDocumentNode<{
    __typename: "PullRequestReviewThread";
    id: string;
    diffSide: "LEFT" | "RIGHT";
    line: number | null;
    startLine: number | null;
    originalLine: number | null;
    isResolved: boolean;
    resolvedBy: {
        login: string;
    } | null;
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
                    __typename?: "User" | undefined;
                    avatarUrl: string;
                    login: string;
                    url: string;
                } | {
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
}, {}, {
    fragment: "reviewCommentsAccumulator_reviewThread";
    on: "PullRequestReviewThread";
    masked: false;
}>;
/**
 * All of one review thread's comments, fetched page by page until there are no
 * more. Keyed under `KEYS.reviewAll(prId)`, so review mutations refetch it.
 *
 * `threadId` is fixed: the aggregator creates one of these per thread (with
 * `mapArray`) and disposes it when the thread goes away.
 */
export declare function useReviewComments(prId: Accessor<string>, threadId: string): {
    comments: Accessor<{
        id: string;
        author: {
            __typename?: "User" | undefined;
            avatarUrl: string;
            login: string;
            url: string;
        } | {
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
    }[]>;
    error: () => QueryError | null;
    /** True until every page has arrived. */
    loading: () => boolean;
};
