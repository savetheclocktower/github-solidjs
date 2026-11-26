import { Accessor } from 'solid-js';
export default function useAddPrReviewCommentMutation(prId: Accessor<string>): import("@tanstack/solid-query").UseMutationResult<{
    addPullRequestReviewThreadReply: {
        comment: {
            id: string;
            author: {
                __typename?: "Bot" | undefined;
                avatarUrl: string;
                login: string;
            } | {
                __typename?: "Mannequin" | undefined;
                avatarUrl: string;
                login: string;
            } | {
                __typename?: "Organization" | undefined;
                avatarUrl: string;
                login: string;
            } | {
                __typename?: "User" | undefined;
                avatarUrl: string;
                login: string;
            } | {
                __typename?: "EnterpriseUserAccount" | undefined;
                avatarUrl: string;
                login: string;
            } | null;
            body: string;
            bodyHTML: string;
            isMinimized: boolean;
            viewerCanReact: boolean;
            viewerCanUpdate: boolean;
            path: string;
            position: number | null;
            createdAt: string;
            lastEditedAt: string | null;
            url: string;
            authorAssociation: "COLLABORATOR" | "CONTRIBUTOR" | "FIRST_TIMER" | "FIRST_TIME_CONTRIBUTOR" | "MANNEQUIN" | "MEMBER" | "NONE" | "OWNER";
            pullRequestReview: {
                id: string;
                state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
            } | null;
            __typename?: "PullRequestReviewComment" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | null;
    } | null;
}, Error, {
    pullRequestReviewThreadId: string;
    pullRequestReviewId?: string | null | undefined;
    clientMutationId?: string | null | undefined;
    body: string;
}, unknown>;
