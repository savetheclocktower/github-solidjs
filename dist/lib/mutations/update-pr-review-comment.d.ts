import { Accessor } from 'solid-js';
export default function useUpdatePrReviewCommentMutation(prId: Accessor<string>): import("@tanstack/solid-query").CreateMutationResult<{
    updatePullRequestReviewComment: {
        pullRequestReviewComment: {
            id: string;
            lastEditedAt: string | null;
            body: string;
            bodyHTML: string;
        } | null;
    } | null;
}, Error, import("../types/graphql-cache").$tadaInput_8b0b64b5d6ff3c73_UpdatePullRequestReviewCommentInput, unknown>;
