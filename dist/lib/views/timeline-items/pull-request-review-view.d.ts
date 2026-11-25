import { ResultOf } from '../../graphql/index';
export declare const PULL_REQUEST_REVIEW_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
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
    state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
    bodyHTML: string;
    submittedAt: string | null;
    comments: {
        totalCount: number;
        nodes: ({
            path: string;
            bodyHTML: string;
        } | null)[] | null;
    };
}, {}, {
    fragment: "pullRequestReviewView_item";
    on: "PullRequestReview";
    masked: false;
}>;
interface PullRequestReviewViewProps {
    item: ResultOf<typeof PULL_REQUEST_REVIEW_VIEW_ITEM>;
    openReviews(): unknown;
    switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
}
/**
 * A glimpse of a review in the timeline: who, what verdict, how many comments.
 * The review itself is read in the Reviews tab.
 */
export default function PullRequestReviewView(props: PullRequestReviewViewProps): import("solid-js").JSX.Element;
export {};
