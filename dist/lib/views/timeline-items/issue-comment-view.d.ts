import { ResultOf } from '../../graphql/index';
export declare const ISSUE_COMMENT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
    author: {
        __typename?: "User" | undefined;
        avatarUrl: string;
        login: string;
    } | {
        __typename?: "Bot" | undefined;
        avatarUrl: string;
        login: string;
    } | {
        __typename?: "EnterpriseUserAccount" | undefined;
        avatarUrl: string;
        login: string;
    } | {
        __typename?: "Mannequin" | undefined;
        avatarUrl: string;
        login: string;
    } | {
        __typename?: "Organization" | undefined;
        avatarUrl: string;
        login: string;
    } | null;
    bodyHTML: string;
    createdAt: string;
    url: string;
}, {}, {
    fragment: "issueCommentView_item";
    on: "IssueComment";
    masked: false;
}>;
interface IssueCommentViewProps {
    item: ResultOf<typeof ISSUE_COMMENT_VIEW_ITEM>;
    switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
}
/** A comment on the issue or pull request's conversation. */
export default function IssueCommentView(props: IssueCommentViewProps): import("solid-js").JSX.Element;
export {};
