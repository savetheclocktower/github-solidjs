export declare const CROSS_REFERENCED_EVENT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
    id: string;
    isCrossRepository: boolean;
    source: {
        __typename: "PullRequest";
        number: number;
        title: string;
        url: string;
        prState: "OPEN" | "CLOSED" | "MERGED";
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
        __typename: "Issue";
        number: number;
        title: string;
        url: string;
        issueState: "OPEN" | "CLOSED";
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
