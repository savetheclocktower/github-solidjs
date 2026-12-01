import { Accessor } from 'solid-js';
import { ResultOf } from '../graphql/index';
import { NonNullableList } from '../types/util';
import { QueryError } from '../views/query-error-view';
export declare const REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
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
                    __typename?: "User" | undefined;
                    login: string;
                    avatarUrl: string;
                    url: string;
                } | {
                    __typename?: "Bot" | undefined;
                    login: string;
                    avatarUrl: string;
                    url: string;
                } | {
                    __typename?: "EnterpriseUserAccount" | undefined;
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
}, {}, {
    fragment: "reviewSummariesAccumulator_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
export type RSAPullRequest = ResultOf<typeof REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST>;
export type RSAPullRequestReview = NonNullable<NonNullableList<NonNullable<RSAPullRequest['reviews']>['edges']>[number]['node']>;
/**
 * All of a pull request's reviews, oldest first, fetched page by page until
 * there are no more. Keyed under `KEYS.reviewAll(prId)`, so review mutations
 * refetch it.
 */
export declare function useReviewSummaries(prId: Accessor<string>): {
    summaries: Accessor<{
        id: string;
        body: string;
        bodyHTML: string;
        state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
        submittedAt: string | null;
        lastEditedAt: string | null;
        url: string;
        author: {
            __typename?: "User" | undefined;
            login: string;
            avatarUrl: string;
            url: string;
        } | {
            __typename?: "Bot" | undefined;
            login: string;
            avatarUrl: string;
            url: string;
        } | {
            __typename?: "EnterpriseUserAccount" | undefined;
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
    }[]>;
    error: () => QueryError | null;
    /** True until every page has arrived. */
    loading: () => boolean;
};
