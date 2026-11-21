export default function useUpdatePrReviewCommentMutation(): Promise<import("@tanstack/solid-query").UseMutationResult<{
    updatePullRequestReviewComment: {
        pullRequestReviewComment: {
            id: string;
            lastEditedAt: string | null;
            body: string;
            bodyHTML: string;
        } | null;
    } | null;
}, Error, {
    pullRequestReviewCommentId: string;
    clientMutationId?: string | null | undefined;
    body: string;
}, unknown>>;
