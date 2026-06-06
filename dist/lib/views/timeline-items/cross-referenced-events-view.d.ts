export declare const CROSS_REFERENCED_EVENTS_VIEW_NODES: import("gql.tada").TadaDocumentNode<{
    id: string;
    referencedAt: string;
    isCrossRepository: boolean;
    actor: {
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
    source: {
        __typename: "Issue";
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
    } | {
        __typename: "PullRequest";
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
    };
    [$tada.fragmentRefs]: {
        crossReferencedEventView_item: "CrossReferencedEvent";
    };
}, {}, {
    fragment: "crossReferencedEventsView_nodes";
    on: "CrossReferencedEvent";
    masked: true;
}>;
