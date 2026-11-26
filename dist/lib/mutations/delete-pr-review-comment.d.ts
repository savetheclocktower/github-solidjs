import { Accessor } from 'solid-js';
export default function useDeletePrReviewCommentMutation(prId: Accessor<string>): import("@tanstack/solid-query").UseMutationResult<{
    deletePullRequestReviewComment: {
        pullRequestReview: {
            id: string;
        } | null;
    } | null;
}, Error, {
    id: string;
    clientMutationId?: string | null | undefined;
}, unknown>;
