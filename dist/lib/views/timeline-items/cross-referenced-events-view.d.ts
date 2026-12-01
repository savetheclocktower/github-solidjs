import { ResultOf } from '../../graphql/index';
export declare const CROSS_REFERENCED_EVENTS_VIEW_NODES: import("gql.tada").TadaDocumentNode<{
    id: string;
    referencedAt: string;
    isCrossRepository: boolean;
    actor: {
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
    source: ({
        __typename: "Issue";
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
    } | {
        __typename: "PullRequest";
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
    }) & ({
        __typename: "Issue";
        number: number;
        title: string;
        url: string;
        issueState: "OPEN" | "CLOSED";
        repository: {
            name: string;
            isPrivate: boolean;
            owner: {
                __typename?: "User" | undefined;
                login: string;
            } | {
                __typename?: "Organization" | undefined;
                login: string;
            };
        };
    } | {
        __typename: "PullRequest";
        number: number;
        title: string;
        url: string;
        prState: "OPEN" | "CLOSED" | "MERGED";
        repository: {
            name: string;
            isPrivate: boolean;
            owner: {
                __typename?: "User" | undefined;
                login: string;
            } | {
                __typename?: "Organization" | undefined;
                login: string;
            };
        };
    });
}, {}, {
    fragment: "crossReferencedEventsView_nodes";
    on: "CrossReferencedEvent";
    masked: false;
}>;
type Node = ResultOf<typeof CROSS_REFERENCED_EVENTS_VIEW_NODES>;
/** A run of consecutive references to this issue or pull request. */
export default function CrossReferencedEventsView(props: {
    nodes: Node[];
}): import("solid-js").JSX.Element;
export {};
