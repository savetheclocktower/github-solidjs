export default function useDeletePrReviewMutation(): import("@tanstack/solid-query").UseMutationResult<{
    deletePullRequestReview: {
        pullRequestReview: {
            id: string;
        } | null;
    } | null;
}, Error, {
    input: {
        pullRequestReviewId: string;
        clientMutationId?: string | null | undefined;
    };
}, unknown>;
