import { Accessor } from 'solid-js';
export default function useUpdatePrReviewSummaryMutation(prId: Accessor<string>): import("@tanstack/solid-query").CreateMutationResult<{
    updatePullRequestReview: {
        pullRequestReview: {
            id: string;
            lastEditedAt: string | null;
            body: string;
            bodyHTML: string;
        } | null;
    } | null;
}, Error, import("../types/graphql-cache").$tadaInput_9b20a507878f4e87_UpdatePullRequestReviewInput, unknown>;
