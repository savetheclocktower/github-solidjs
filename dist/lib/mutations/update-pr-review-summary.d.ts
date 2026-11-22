import { Accessor } from 'solid-js';
export default function useUpdatePrReviewSummaryMutation(prId: Accessor<string>): import("@tanstack/solid-query").UseMutationResult<{
    updatePullRequestReview: {
        pullRequestReview: {
            id: string;
            lastEditedAt: string | null;
            body: string;
            bodyHTML: string;
        } | null;
    } | null;
}, Error, {
    pullRequestReviewId: string;
    clientMutationId?: string | null | undefined;
    body: string;
}, unknown>;
