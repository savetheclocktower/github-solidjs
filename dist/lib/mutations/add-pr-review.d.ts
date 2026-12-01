import { Accessor } from 'solid-js';
/**
 * Submit a pull request review.
 */
export default function useAddPrReviewMutation(prId: Accessor<string>): import("@tanstack/solid-query").CreateMutationResult<{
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
                    __typename?: "User" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "Bot" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "EnterpriseUserAccount" | undefined;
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
                } | null;
                __typename?: "PullRequestReview" | undefined;
                reactionGroups: {
                    content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                    viewerHasReacted: boolean;
                    reactors: {
                        totalCount: number;
                    };
                }[] | null;
            } | null;
        } | null;
    } | null;
}, Error, import("../types/graphql-cache").$tadaInput_cc3a7f61d3cd2232_AddPullRequestReviewInput, unknown>;
