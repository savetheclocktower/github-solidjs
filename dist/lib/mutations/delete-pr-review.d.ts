import { Accessor } from 'solid-js';
export default function useDeletePrReviewMutation(prId: Accessor<string>): import("@tanstack/solid-query").CreateMutationResult<{
    deletePullRequestReview: {
        pullRequestReview: {
            id: string;
        } | null;
    } | null;
}, Error, import("../types/graphql-cache").$tadaInput_d32ed878d06082b3_DeletePullRequestReviewInput, unknown>;
