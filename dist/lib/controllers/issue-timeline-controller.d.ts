export declare const ISSUE_TIMELINE_CONTROLLER_ISSUE: import("gql.tada").TadaDocumentNode<{
    url: string;
    timelineItems: {
        pageInfo: {
            endCursor: string | null;
            hasNextPage: boolean;
        };
        edges: ({
            cursor: string;
            node: {
                __typename: "ClosedEvent";
            } | {
                __typename: "CrossReferencedEvent";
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
                source: ({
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
                }) & ({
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
                });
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
                __typename: "CommentDeletedEvent";
            } | {
                __typename: "ConnectedEvent";
            } | {
                __typename: "ConvertedNoteToIssueEvent";
            } | {
                __typename: "ConvertedToDiscussionEvent";
            } | {
                __typename: "DemilestonedEvent";
            } | {
                __typename: "DisconnectedEvent";
            } | {
                __typename: "IssueComment";
                author: {
                    __typename?: "Bot" | undefined;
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
                } | {
                    __typename?: "User" | undefined;
                    avatarUrl: string;
                    login: string;
                } | {
                    __typename?: "EnterpriseUserAccount" | undefined;
                    avatarUrl: string;
                    login: string;
                } | null;
                bodyHTML: string;
                createdAt: string;
                url: string;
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
}, {}, {
    fragment: "issueTimelineController_issue";
    on: "Issue";
    masked: false;
}>;
/**
 * An issue's timeline, one page at a time. The first page loads on its own;
 * later pages load when `loadMore` is called (the [Load More] button). As with
 * pull requests, a refresh of the detail view invalidates it.
 */
export declare function useIssueTimeline(url: () => string): {
    /** Whether the first page has loaded. */
    isLoaded: () => boolean;
    edges: import("solid-js").Accessor<{
        cursor: string;
        node: {
            __typename: "ClosedEvent";
        } | {
            __typename: "CrossReferencedEvent";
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
            source: ({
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
            }) & ({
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
            });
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
            __typename: "CommentDeletedEvent";
        } | {
            __typename: "ConnectedEvent";
        } | {
            __typename: "ConvertedNoteToIssueEvent";
        } | {
            __typename: "ConvertedToDiscussionEvent";
        } | {
            __typename: "DemilestonedEvent";
        } | {
            __typename: "DisconnectedEvent";
        } | {
            __typename: "IssueComment";
            author: {
                __typename?: "Bot" | undefined;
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
            } | {
                __typename?: "User" | undefined;
                avatarUrl: string;
                login: string;
            } | {
                __typename?: "EnterpriseUserAccount" | undefined;
                avatarUrl: string;
                login: string;
            } | null;
            bodyHTML: string;
            createdAt: string;
            url: string;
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
    }[]>;
    hasMore: () => boolean;
    isLoadingMore: () => boolean;
    loadMore: () => undefined;
    isPending: () => boolean;
    error: () => Error | null;
};
