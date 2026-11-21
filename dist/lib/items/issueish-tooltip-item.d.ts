import { ResultOf } from '../graphql/index';
export type QueryResult = ResultOf<typeof QUERY>;
declare const QUERY: import("gql.tada").TadaDocumentNode<{
    resource: {
        __typename: "CheckRun";
    } | {
        __typename: "Commit";
    } | {
        __typename: "PullRequest";
        prState: "OPEN" | "CLOSED" | "MERGED";
        number: number;
        title: string;
        repository: {
            name: string;
            owner: {
                __typename?: "Organization" | undefined;
                login: string;
            } | {
                __typename?: "User" | undefined;
                login: string;
            };
        };
        author: {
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
        } | {
            __typename?: "User" | undefined;
            login: string;
            avatarUrl: string;
        } | null;
    } | {
        __typename: "Repository";
    } | {
        __typename: "Bot";
    } | {
        __typename: "Mannequin";
    } | {
        __typename: "Organization";
    } | {
        __typename: "User";
    } | {
        __typename: "PullRequestCommit";
    } | {
        __typename: "ClosedEvent";
    } | {
        __typename: "ConvertToDraftEvent";
    } | {
        __typename: "CrossReferencedEvent";
    } | {
        __typename: "Gist";
    } | {
        __typename: "Issue";
        issueState: "OPEN" | "CLOSED";
        number: number;
        title: string;
        repository: {
            name: string;
            owner: {
                __typename?: "Organization" | undefined;
                login: string;
            } | {
                __typename?: "User" | undefined;
                login: string;
            };
        };
        author: {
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
        } | {
            __typename?: "User" | undefined;
            login: string;
            avatarUrl: string;
        } | null;
    } | {
        __typename: "MergedEvent";
    } | {
        __typename: "Milestone";
    } | {
        __typename: "ReadyForReviewEvent";
    } | {
        __typename: "Release";
    } | {
        __typename: "RepositoryTopic";
    } | {
        __typename: "ReviewDismissedEvent";
    } | {
        __typename: "TeamDiscussion";
    } | {
        __typename: "TeamDiscussionComment";
    } | {
        __typename: "Workflow";
    } | {
        __typename: "WorkflowRun";
    } | {
        __typename: "WorkflowRunFile";
    } | null;
}, {
    issueishUrl: string;
}, void>;
export default class IssueishTooltipItem {
    issueishUrl: string;
    _element: HTMLDivElement | null;
    constructor(issueishUrl: string);
    getElement(): HTMLDivElement;
    get element(): HTMLDivElement;
    destroy(): void;
}
export {};
