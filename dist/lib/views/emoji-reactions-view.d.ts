import { TooltipManager } from 'atom';
import { FragmentOf } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';
export declare const EMOJI_REACTIONS_VIEW_REACTABLE: import("gql.tada").TadaDocumentNode<{
    __typename?: "PullRequest" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "CommitComment" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "Discussion" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "DiscussionComment" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "Issue" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "IssueComment" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "PullRequestReview" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "PullRequestReviewComment" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "Release" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "TeamDiscussion" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
} | {
    __typename?: "TeamDiscussionComment" | undefined;
    id: string;
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
}, {}, {
    fragment: "emojiReactionsView_reactable";
    on: "Reactable";
    masked: false;
}>;
interface EmojiReactionsViewProps {
    reactable: FragmentOf<typeof EMOJI_REACTIONS_VIEW_REACTABLE>;
    tooltips: TooltipManager;
    addReaction: ActionMethods['addReaction'];
    removeReaction: ActionMethods['removeReaction'];
}
export default function EmojiReactionsView(props: EmojiReactionsViewProps): import("solid-js").JSX.Element;
export {};
