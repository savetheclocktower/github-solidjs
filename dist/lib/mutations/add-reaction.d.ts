/**
 * Add a reaction to something.
 */
export default function useAddReactionMutation(): import("@tanstack/solid-query").CreateMutationResult<{
    addReaction: {
        subject: {
            __typename?: "CommitComment" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "Discussion" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "DiscussionComment" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "Issue" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "IssueComment" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "PullRequest" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "PullRequestReview" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "PullRequestReviewComment" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "Release" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "TeamDiscussion" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | {
            __typename?: "TeamDiscussionComment" | undefined;
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
        } | null;
    } | null;
}, Error, import("../types/graphql-cache").$tadaInput_a2c540bb1970adcc_AddReactionInput, unknown>;
