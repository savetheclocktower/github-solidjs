/**
 * Remove a reaction from something.
 */
export default function useRemoveReactionMutation(): import("@tanstack/solid-query").CreateMutationResult<{
    removeReaction: {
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
}, Error, import("../types/graphql-cache").$tadaInput_6ed6d118f5594490_RemoveReactionInput, unknown>;
