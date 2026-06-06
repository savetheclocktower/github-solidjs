import { Reactable } from '@octokit/graphql-schema';
import { TooltipManager } from 'atom';
export declare const EMOJI_REACTIONS_CONTROLLER_REACTABLE: import("gql.tada").TadaDocumentNode<{
    __typename?: "Issue" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "PullRequest" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "CommitComment" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "Discussion" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "DiscussionComment" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "IssueComment" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "PullRequestReview" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "PullRequestReviewComment" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "Release" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "TeamDiscussion" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
} | {
    __typename?: "TeamDiscussionComment" | undefined;
    id: string;
    [$tada.fragmentRefs]: {
        emojiReactionsView_reactable: "Reactable";
    };
}, {}, {
    fragment: "emojiReactionsController_reactable";
    on: "Reactable";
    masked: true;
}>;
interface EmojiReactionsControllerProps {
    reactable: Reactable;
    tooltips: TooltipManager;
}
export default function EmojiReactionsController(props: EmojiReactionsControllerProps): import("solid-js").JSX.Element;
export {};
