import { Disposable } from 'atom';
import { JSX } from 'solid-js/jsx-runtime';
import { RCAReviewComment, RCAReviewThread } from './review-threads-accumulator';
export declare const REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD: import("gql.tada").TadaDocumentNode<{
    __typename: "PullRequestReviewThread";
    id: string;
    diffSide: "LEFT" | "RIGHT";
    line: number | null;
    startLine: number | null;
    originalLine: number | null;
    comments: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: ({
            cursor: string;
            node: {
                id: string;
                author: {
                    __typename?: "User" | undefined;
                    avatarUrl: string;
                    login: string;
                    url: string;
                } | {
                    __typename?: "Bot" | undefined;
                    avatarUrl: string;
                    login: string;
                    url: string;
                } | {
                    __typename?: "Organization" | undefined;
                    avatarUrl: string;
                    login: string;
                    url: string;
                } | {
                    __typename?: "Mannequin" | undefined;
                    avatarUrl: string;
                    login: string;
                    url: string;
                } | {
                    __typename?: "EnterpriseUserAccount" | undefined;
                    avatarUrl: string;
                    login: string;
                    url: string;
                } | null;
                bodyHTML: unknown;
                body: string;
                isMinimized: boolean;
                state: "PENDING" | "SUBMITTED";
                viewerCanReact: boolean;
                viewerCanUpdate: boolean;
                path: string;
                position: number | null;
                createdAt: string;
                lastEditedAt: string | null;
                url: string;
                authorAssociation: "COLLABORATOR" | "CONTRIBUTOR" | "FIRST_TIMER" | "FIRST_TIME_CONTRIBUTOR" | "MANNEQUIN" | "MEMBER" | "NONE" | "OWNER";
                line: number | null;
                originalLine: number | null;
                startLine: number | null;
                originalStartLine: number | null;
                outdated: boolean;
                [$tada.fragmentRefs]: {
                    emojiReactionsController_reactable: "Reactable";
                };
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "reviewCommentsAccumulator_reviewThread";
    on: "PullRequestReviewThread";
    masked: true;
}>;
interface ReviewCommentsAccumulatorProps {
    thread: RCAReviewThread;
    threadId: string;
    children(bundle: {
        error: Error | null | undefined;
        comments: RCAReviewComment[];
        loading: boolean;
    }): JSX.Element;
    onDidRefetch(callback: () => unknown): Disposable;
}
export default function ReviewCommentsAccumulator(props: ReviewCommentsAccumulatorProps): JSX.Element;
export {};
