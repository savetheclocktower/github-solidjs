import { ResultOf } from '../graphql/index';
export type QueryResult = ResultOf<typeof QUERY>;
declare const QUERY: import("gql.tada").TadaDocumentNode<{
    resource: {
        __typename?: "Commit" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Issue" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "PullRequest" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Bot" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "CheckRun" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "ClosedEvent" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "ConvertToDraftEvent" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "CrossReferencedEvent" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Gist" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Mannequin" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "MergedEvent" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Milestone" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Organization" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "PullRequestCommit" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "ReadyForReviewEvent" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Release" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Repository" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "RepositoryTopic" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "ReviewDismissedEvent" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "TeamDiscussion" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "TeamDiscussionComment" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "User" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "Workflow" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "WorkflowRun" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
    } | {
        __typename?: "WorkflowRunFile" | undefined;
        [$tada.fragmentRefs]: {
            issueishTooltipContainer_resource: "UniformResourceLocatable";
        };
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
