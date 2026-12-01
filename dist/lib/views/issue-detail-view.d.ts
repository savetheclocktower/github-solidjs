import { FragmentOf } from '../graphql/index';
export declare const ISSUE_DETAIL_VIEW_REPOSITORY: import("gql.tada").TadaDocumentNode<{
    __typename: "Repository";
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
    masked: false;
}>;
export declare const ISSUE_DETAIL_VIEW_ISSUE: import("gql.tada").TadaDocumentNode<{
    id: string;
    __typename: "Issue";
    url: string;
    state: "OPEN" | "CLOSED";
    number: number;
    title: string;
    bodyHTML: string;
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
        __typename?: "EnterpriseUserAccount" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | {
        __typename?: "Mannequin" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | {
        __typename?: "Organization" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | null;
    timelineItems: {
        pageInfo: {
            endCursor: string | null;
            hasNextPage: boolean;
        };
        edges: ({
            cursor: string;
            node: {
                __typename: "IssueComment";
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
            } | {
                __typename: "AddedToProjectEvent";
            } | {
                __typename: "AssignedEvent";
            } | {
                __typename: "BlockedByAddedEvent";
            } | {
                __typename: "BlockedByRemovedEvent";
            } | {
                __typename: "BlockingAddedEvent";
            } | {
                __typename: "BlockingRemovedEvent";
            } | {
                __typename: "ClosedEvent";
            } | {
                __typename: "CommentDeletedEvent";
            } | {
                __typename: "ConnectedEvent";
            } | {
                __typename: "ConvertedNoteToIssueEvent";
            } | {
                __typename: "ConvertedToDiscussionEvent";
            } | {
                __typename: "CrossReferencedEvent";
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
            } | {
                __typename: "DemilestonedEvent";
            } | {
                __typename: "DisconnectedEvent";
            } | {
                __typename: "IssueTypeAddedEvent";
            } | {
                __typename: "IssueTypeChangedEvent";
            } | {
                __typename: "IssueTypeRemovedEvent";
            } | {
                __typename: "LabeledEvent";
            } | {
                __typename: "LockedEvent";
            } | {
                __typename: "MarkedAsDuplicateEvent";
            } | {
                __typename: "MentionedEvent";
            } | {
                __typename: "MilestonedEvent";
            } | {
                __typename: "MovedColumnsInProjectEvent";
            } | {
                __typename: "ParentIssueAddedEvent";
            } | {
                __typename: "ParentIssueRemovedEvent";
            } | {
                __typename: "PinnedEvent";
            } | {
                __typename: "ReferencedEvent";
            } | {
                __typename: "RemovedFromProjectEvent";
            } | {
                __typename: "RenamedTitleEvent";
            } | {
                __typename: "ReopenedEvent";
            } | {
                __typename: "SubIssueAddedEvent";
            } | {
                __typename: "SubIssueRemovedEvent";
            } | {
                __typename: "SubscribedEvent";
            } | {
                __typename: "TransferredEvent";
            } | {
                __typename: "UnassignedEvent";
            } | {
                __typename: "UnlabeledEvent";
            } | {
                __typename: "UnlockedEvent";
            } | {
                __typename: "UnmarkedAsDuplicateEvent";
            } | {
                __typename: "UnpinnedEvent";
            } | {
                __typename: "UnsubscribedEvent";
            } | {
                __typename: "UserBlockedEvent";
            } | null;
        } | null)[] | null;
    };
    reactionGroups: {
        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
        viewerHasReacted: boolean;
        reactors: {
            totalCount: number;
        };
    }[] | null;
    viewerCanReact: boolean;
}, {}, {
    fragment: "issueDetailView_issue";
    on: "Issue";
    masked: false;
}>;
interface IssueDetailViewProps {
    repository: FragmentOf<typeof ISSUE_DETAIL_VIEW_REPOSITORY>;
    issue: FragmentOf<typeof ISSUE_DETAIL_VIEW_ISSUE>;
    isRefreshing: boolean;
    switchToIssueish(owner: string, name: string, number: number): Promise<void>;
    refresh(): Promise<void>;
}
/** The detail view for a GitHub issue. Pull requests have their own view. */
export default function IssueDetailView(props: IssueDetailViewProps): import("solid-js").JSX.Element;
export {};
