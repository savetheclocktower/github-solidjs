export declare const ISSUE_DETAIL_VIEW_REPOSITORY: import("gql.tada").TadaDocumentNode<{
    id: string;
    name: string;
    owner: {
        __typename?: "User" | undefined;
        login: string;
    } | {
        __typename?: "Organization" | undefined;
        login: string;
    };
}, {}, {
    fragment: "issueDetailView_repository";
    on: "Repository";
    masked: true;
}>;
export declare const ISSUE_DETAIL_VIEW_ISSUE: import("gql.tada").TadaDocumentNode<{
    id: string;
    __typename: "Issue";
    url: string;
    state: "CLOSED" | "OPEN";
    number: number;
    title: string;
    bodyHTML: unknown;
    author: {
        __typename?: "User" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | {
        __typename?: "Bot" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | {
        __typename?: "Organization" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | {
        __typename?: "Mannequin" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | {
        __typename?: "EnterpriseUserAccount" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | null;
    [$tada.fragmentRefs]: {
        issueTimelineController_issue: "Issue";
    } & {
        emojiReactionsView_reactable: "Reactable";
    };
}, {}, {
    fragment: "issueDetailView_issue";
    on: "Issue";
    masked: true;
}>;
