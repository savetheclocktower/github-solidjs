/**
 * Submit a pull request review.
 */
export default function useAddPrReviewMutation(): import("@tanstack/solid-query").UseMutationResult<{
    addPullRequestReview: {
        reviewEdge: {
            node: {
                id: string;
                body: string;
                bodyHTML: string;
                state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
                submittedAt: string | null;
                viewerCanReact: boolean;
                viewerCanUpdate: boolean;
                author: {
                    __typename?: "Bot" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "Mannequin" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "Organization" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "User" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "EnterpriseUserAccount" | undefined;
                    login: string;
                    avatarUrl: string;
                } | null;
                [$tada.fragmentRefs]: {
                    emojiReactionsController_reactable: "Reactable";
                };
            } | null;
        } | null;
    } | null;
}, Error, {
    input: {
        threads?: ({
            startSide?: "LEFT" | "RIGHT" | null | undefined;
            startLine?: number | null | undefined;
            side?: "LEFT" | "RIGHT" | null | undefined;
            path?: string | null | undefined;
            line?: number | null | undefined;
            body: string;
        } | null)[] | null | undefined;
        pullRequestId: string;
        event?: "COMMENT" | "APPROVE" | "DISMISS" | "REQUEST_CHANGES" | null | undefined;
        commitOID?: string | null | undefined;
        comments?: ({
            position: number;
            path: string;
            body: string;
        } | null)[] | null | undefined;
        clientMutationId?: string | null | undefined;
        body?: string | null | undefined;
    };
}, unknown>;
