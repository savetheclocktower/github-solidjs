import { Accessor } from 'solid-js';
export default function useDeletePrReviewMutation(prId: Accessor<string>): import("@tanstack/solid-query").UseMutationResult<{
    deletePullRequestReview: {
        pullRequestReview: {
            id: string;
        } | null;
    } | null;
}, Error, {
    pullRequestReviewId: string;
    clientMutationId?: string | null | undefined;
}, unknown>;
