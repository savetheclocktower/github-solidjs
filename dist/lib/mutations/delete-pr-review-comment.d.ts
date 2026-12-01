import { Accessor } from 'solid-js';
export default function useDeletePrReviewCommentMutation(prId: Accessor<string>): import("@tanstack/solid-query").CreateMutationResult<{
    deletePullRequestReviewComment: {
        pullRequestReview: {
            id: string;
        } | null;
    } | null;
}, Error, import("../types/graphql-cache").$tadaInput_5b595f5018f04f95_DeletePullRequestReviewCommentInput, unknown>;
