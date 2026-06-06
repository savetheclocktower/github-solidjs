export default function useUpdatePrReviewSummaryMutation(): Promise<import("@tanstack/solid-query").UseMutationResult<{
    updatePullRequestReview: {
        pullRequestReview: {
            id: string;
            lastEditedAt: string | null;
            body: string;
            bodyHTML: string;
        } | null;
    } | null;
}, Error, {
    input: {
        pullRequestReviewId: string;
        clientMutationId?: string | null | undefined;
        body: string;
    };
}, unknown>>;
