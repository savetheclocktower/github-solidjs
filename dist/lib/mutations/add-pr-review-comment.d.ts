export default function useAddPrReviewCommentMutation(): import("@tanstack/solid-query").UseMutationResult<{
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
            [$tada.fragmentRefs]: {
                emojiReactionsController_reactable: "Reactable";
            };
        } | null;
    } | null;
}, Error, {
    input: {
        pullRequestReviewThreadId: string;
        pullRequestReviewId?: string | null | undefined;
        clientMutationId?: string | null | undefined;
        body: string;
    };
}, unknown>;
