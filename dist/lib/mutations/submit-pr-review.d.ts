import { Accessor } from 'solid-js';
/**
 * Add a review to a pull request.
 */
export default function useSubmitPrReviewMutation(prId: Accessor<string>): import("@tanstack/solid-query").CreateMutationResult<{
    submitPullRequestReview: {
        pullRequestReview: {
            id: string;
        } | null;
    } | null;
}, Error, import("../types/graphql-cache").$tadaInput_96e43c7572fdb0ca_SubmitPullRequestReviewInput, unknown>;
