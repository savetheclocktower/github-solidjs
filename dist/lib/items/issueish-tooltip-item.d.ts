import { Owner } from 'solid-js';
import { ResultOf } from '../graphql/index';
export type QueryResult = ResultOf<typeof QUERY>;
declare const QUERY: import("gql.tada").TadaDocumentNode<{
    resource: {
        __typename: "Issue";
        issueState: "OPEN" | "CLOSED";
        number: number;
        title: string;
        repository: {
            name: string;
            owner: {
                __typename?: "User" | undefined;
                login: string;
            } | {
                __typename?: "Organization" | undefined;
                login: string;
            };
        };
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
    } | {
        __typename: "PullRequest";
        prState: "OPEN" | "CLOSED" | "MERGED";
        number: number;
        title: string;
        repository: {
            name: string;
            owner: {
                __typename?: "User" | undefined;
                login: string;
            } | {
                __typename?: "Organization" | undefined;
                login: string;
            };
        };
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
    } | {
        __typename: "Release";
    } | {
        __typename: "TeamDiscussion";
    } | {
        __typename: "TeamDiscussionComment";
    } | {
        __typename: "User";
    } | {
        __typename: "Bot";
    } | {
        __typename: "Mannequin";
    } | {
        __typename: "Organization";
    } | {
        __typename: "CheckRun";
    } | {
        __typename: "ClosedEvent";
    } | {
        __typename: "Commit";
    } | {
        __typename: "ConvertToDraftEvent";
    } | {
        __typename: "CrossReferencedEvent";
    } | {
        __typename: "Gist";
    } | {
        __typename: "MergedEvent";
    } | {
        __typename: "Milestone";
    } | {
        __typename: "PullRequestCommit";
    } | {
        __typename: "ReadyForReviewEvent";
    } | {
        __typename: "Repository";
    } | {
        __typename: "RepositoryTopic";
    } | {
        __typename: "ReviewDismissedEvent";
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
    private owner;
    private _element;
    private disposeView;
    /**
     * @param owner The reactive owner of the component that shows this tooltip
     *   (`getOwner()` there). The tooltip renders in its own root, outside that
     *   component's tree, so it needs the owner to see its contexts (query
     *   client, GitHub client, Atom services).
     */
    constructor(issueishUrl: string, owner: Owner | null);
    getElement(): HTMLDivElement;
    get element(): HTMLDivElement;
    destroy(): void;
}
export {};
