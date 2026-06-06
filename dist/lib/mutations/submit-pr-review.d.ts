/**
 * Add a review to a pull request.
 */
export default function useSubmitPrReviewMutation(): import("@tanstack/solid-query").UseMutationResult<{
    submitPullRequestReview: {
        pullRequestReview: {
            id: string;
        } | null;
    } | null;
}, Error, {
    input: {
        pullRequestReviewId?: string | null | undefined;
        pullRequestId?: string | null | undefined;
        event: "COMMENT" | "APPROVE" | "DISMISS" | "REQUEST_CHANGES";
        clientMutationId?: string | null | undefined;
        body?: string | null | undefined;
    };
}, unknown>;
