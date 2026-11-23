export declare const CROSS_REFERENCED_EVENT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
    id: string;
    isCrossRepository: boolean;
    source: {
        __typename: "Issue";
        number: number;
        title: string;
        url: string;
        issueState: "CLOSED" | "OPEN";
        repository: {
            name: string;
            isPrivate: boolean;
            owner: {
                __typename?: "Organization" | undefined;
                login: string;
            } | {
                __typename?: "User" | undefined;
                login: string;
            };
        };
    } | {
        __typename: "PullRequest";
        number: number;
        title: string;
        url: string;
        prState: "CLOSED" | "OPEN" | "MERGED";
        repository: {
            name: string;
            isPrivate: boolean;
            owner: {
                __typename?: "Organization" | undefined;
                login: string;
            } | {
                __typename?: "User" | undefined;
                login: string;
            };
        };
    };
}, {}, {
    fragment: "crossReferencedEventView_item";
    on: "CrossReferencedEvent";
    masked: false;
}>;
