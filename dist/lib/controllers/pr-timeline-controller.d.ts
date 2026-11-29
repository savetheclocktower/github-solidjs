export declare const PR_TIMELINE_CONTROLLER_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    url: string;
    headRefName: string;
    headRepositoryOwner: {
        __typename?: "Organization" | undefined;
        login: string;
    } | {
        __typename?: "User" | undefined;
        login: string;
    } | null;
    repository: {
        owner: {
            __typename?: "Organization" | undefined;
            login: string;
        } | {
            __typename?: "User" | undefined;
            login: string;
        };
    };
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
                __typename: "ConvertToDraftEvent";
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
                __typename: "MergedEvent";
                actor: {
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
                commit: {
                    oid: string;
                } | null;
                mergeRefName: string;
                createdAt: string;
            } | {
                __typename: "PullRequestCommit";
                commit: {
                    id: string;
                    author: ({
                        name: string | null;
                        user: {
                            login: string;
                        } | null;
                    } & {
                        name: string | null;
                        avatarUrl: string;
                        user: {
                            login: string;
                        } | null;
                    }) | null;
                    committer: {
                        name: string | null;
                        email: string | null;
                        avatarUrl: string;
                        user: {
                            login: string;
                        } | null;
                    } | null;
                    authoredByCommitter: boolean;
                    sha: string;
                    message: string;
                    messageHeadlineHTML: string;
                    commitUrl: string;
                };
            } | {
                __typename: "ReadyForReviewEvent";
            } | {
                __typename: "ReviewDismissedEvent";
            } | {
                __typename: "AddedToMergeQueueEvent";
            } | {
                __typename: "AddedToProjectEvent";
            } | {
                __typename: "AssignedEvent";
            } | {
                __typename: "AutoMergeDisabledEvent";
            } | {
                __typename: "AutoMergeEnabledEvent";
            } | {
                __typename: "AutoRebaseEnabledEvent";
            } | {
                __typename: "AutoSquashEnabledEvent";
            } | {
                __typename: "AutomaticBaseChangeFailedEvent";
            } | {
                __typename: "AutomaticBaseChangeSucceededEvent";
            } | {
                __typename: "BaseRefChangedEvent";
            } | {
                __typename: "BaseRefDeletedEvent";
            } | {
                __typename: "BaseRefForcePushedEvent";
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
                __typename: "DeployedEvent";
            } | {
                __typename: "DeploymentEnvironmentChangedEvent";
            } | {
                __typename: "DisconnectedEvent";
            } | {
                __typename: "HeadRefDeletedEvent";
            } | {
                __typename: "HeadRefForcePushedEvent";
                actor: {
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
                beforeCommit: {
                    oid: string;
                } | null;
                afterCommit: {
                    oid: string;
                } | null;
                createdAt: string;
            } | {
                __typename: "HeadRefRestoredEvent";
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
                __typename: "PullRequestCommitCommentThread";
                commit: {
                    oid: string;
                };
                comments: {
                    edges: ({
                        node: {
                            id: string;
                            author: {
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
                            commit: {
                                oid: string;
                            } | null;
                            bodyHTML: string;
                            createdAt: string;
                            path: string | null;
                            position: number | null;
                        } | null;
                    } | null)[] | null;
                };
            } | {
                __typename: "PullRequestReview";
                author: {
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
                state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
                bodyHTML: string;
                submittedAt: string | null;
                comments: {
                    totalCount: number;
                    nodes: ({
                        path: string;
                        bodyHTML: string;
                    } | null)[] | null;
                };
            } | {
                __typename: "PullRequestReviewThread";
            } | {
                __typename: "PullRequestRevisionMarker";
            } | {
                __typename: "ReferencedEvent";
            } | {
                __typename: "RemovedFromMergeQueueEvent";
            } | {
                __typename: "RemovedFromProjectEvent";
            } | {
                __typename: "RenamedTitleEvent";
            } | {
                __typename: "ReopenedEvent";
            } | {
                __typename: "ReviewRequestRemovedEvent";
            } | {
                __typename: "ReviewRequestedEvent";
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
    fragment: "prTimelineController_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
/**
 * A pull request's timeline, one page at a time. The first page loads on its
 * own; later pages load when `loadMore` is called (the [Load More] button).
 */
export declare function usePullRequestTimeline(url: () => string): {
    /** The pull request's own fields (for views that need the issueish). */
    pullRequest: () => {
        __typename: "PullRequest";
        url: string;
        headRefName: string;
        headRepositoryOwner: {
            __typename?: "Organization" | undefined;
            login: string;
        } | {
            __typename?: "User" | undefined;
            login: string;
        } | null;
        repository: {
            owner: {
                __typename?: "Organization" | undefined;
                login: string;
            } | {
                __typename?: "User" | undefined;
                login: string;
            };
        };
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
                    __typename: "ConvertToDraftEvent";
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
                    __typename: "MergedEvent";
                    actor: {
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
                    commit: {
                        oid: string;
                    } | null;
                    mergeRefName: string;
                    createdAt: string;
                } | {
                    __typename: "PullRequestCommit";
                    commit: {
                        id: string;
                        author: ({
                            name: string | null;
                            user: {
                                login: string;
                            } | null;
                        } & {
                            name: string | null;
                            avatarUrl: string;
                            user: {
                                login: string;
                            } | null;
                        }) | null;
                        committer: {
                            name: string | null;
                            email: string | null;
                            avatarUrl: string;
                            user: {
                                login: string;
                            } | null;
                        } | null;
                        authoredByCommitter: boolean;
                        sha: string;
                        message: string;
                        messageHeadlineHTML: string;
                        commitUrl: string;
                    };
                } | {
                    __typename: "ReadyForReviewEvent";
                } | {
                    __typename: "ReviewDismissedEvent";
                } | {
                    __typename: "AddedToMergeQueueEvent";
                } | {
                    __typename: "AddedToProjectEvent";
                } | {
                    __typename: "AssignedEvent";
                } | {
                    __typename: "AutoMergeDisabledEvent";
                } | {
                    __typename: "AutoMergeEnabledEvent";
                } | {
                    __typename: "AutoRebaseEnabledEvent";
                } | {
                    __typename: "AutoSquashEnabledEvent";
                } | {
                    __typename: "AutomaticBaseChangeFailedEvent";
                } | {
                    __typename: "AutomaticBaseChangeSucceededEvent";
                } | {
                    __typename: "BaseRefChangedEvent";
                } | {
                    __typename: "BaseRefDeletedEvent";
                } | {
                    __typename: "BaseRefForcePushedEvent";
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
                    __typename: "DeployedEvent";
                } | {
                    __typename: "DeploymentEnvironmentChangedEvent";
                } | {
                    __typename: "DisconnectedEvent";
                } | {
                    __typename: "HeadRefDeletedEvent";
                } | {
                    __typename: "HeadRefForcePushedEvent";
                    actor: {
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
                    beforeCommit: {
                        oid: string;
                    } | null;
                    afterCommit: {
                        oid: string;
                    } | null;
                    createdAt: string;
                } | {
                    __typename: "HeadRefRestoredEvent";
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
                    __typename: "PullRequestCommitCommentThread";
                    commit: {
                        oid: string;
                    };
                    comments: {
                        edges: ({
                            node: {
                                id: string;
                                author: {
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
                                commit: {
                                    oid: string;
                                } | null;
                                bodyHTML: string;
                                createdAt: string;
                                path: string | null;
                                position: number | null;
                            } | null;
                        } | null)[] | null;
                    };
                } | {
                    __typename: "PullRequestReview";
                    author: {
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
                    state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
                    bodyHTML: string;
                    submittedAt: string | null;
                    comments: {
                        totalCount: number;
                        nodes: ({
                            path: string;
                            bodyHTML: string;
                        } | null)[] | null;
                    };
                } | {
                    __typename: "PullRequestReviewThread";
                } | {
                    __typename: "PullRequestRevisionMarker";
                } | {
                    __typename: "ReferencedEvent";
                } | {
                    __typename: "RemovedFromMergeQueueEvent";
                } | {
                    __typename: "RemovedFromProjectEvent";
                } | {
                    __typename: "RenamedTitleEvent";
                } | {
                    __typename: "ReopenedEvent";
                } | {
                    __typename: "ReviewRequestRemovedEvent";
                } | {
                    __typename: "ReviewRequestedEvent";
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
    };
    edges: import("solid-js").Accessor<{
        cursor: string;
        node: {
            __typename: "ClosedEvent";
        } | {
            __typename: "ConvertToDraftEvent";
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
            __typename: "MergedEvent";
            actor: {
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
            commit: {
                oid: string;
            } | null;
            mergeRefName: string;
            createdAt: string;
        } | {
            __typename: "PullRequestCommit";
            commit: {
                id: string;
                author: ({
                    name: string | null;
                    user: {
                        login: string;
                    } | null;
                } & {
                    name: string | null;
                    avatarUrl: string;
                    user: {
                        login: string;
                    } | null;
                }) | null;
                committer: {
                    name: string | null;
                    email: string | null;
                    avatarUrl: string;
                    user: {
                        login: string;
                    } | null;
                } | null;
                authoredByCommitter: boolean;
                sha: string;
                message: string;
                messageHeadlineHTML: string;
                commitUrl: string;
            };
        } | {
            __typename: "ReadyForReviewEvent";
        } | {
            __typename: "ReviewDismissedEvent";
        } | {
            __typename: "AddedToMergeQueueEvent";
        } | {
            __typename: "AddedToProjectEvent";
        } | {
            __typename: "AssignedEvent";
        } | {
            __typename: "AutoMergeDisabledEvent";
        } | {
            __typename: "AutoMergeEnabledEvent";
        } | {
            __typename: "AutoRebaseEnabledEvent";
        } | {
            __typename: "AutoSquashEnabledEvent";
        } | {
            __typename: "AutomaticBaseChangeFailedEvent";
        } | {
            __typename: "AutomaticBaseChangeSucceededEvent";
        } | {
            __typename: "BaseRefChangedEvent";
        } | {
            __typename: "BaseRefDeletedEvent";
        } | {
            __typename: "BaseRefForcePushedEvent";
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
            __typename: "DeployedEvent";
        } | {
            __typename: "DeploymentEnvironmentChangedEvent";
        } | {
            __typename: "DisconnectedEvent";
        } | {
            __typename: "HeadRefDeletedEvent";
        } | {
            __typename: "HeadRefForcePushedEvent";
            actor: {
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
            beforeCommit: {
                oid: string;
            } | null;
            afterCommit: {
                oid: string;
            } | null;
            createdAt: string;
        } | {
            __typename: "HeadRefRestoredEvent";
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
            __typename: "PullRequestCommitCommentThread";
            commit: {
                oid: string;
            };
            comments: {
                edges: ({
                    node: {
                        id: string;
                        author: {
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
                        commit: {
                            oid: string;
                        } | null;
                        bodyHTML: string;
                        createdAt: string;
                        path: string | null;
                        position: number | null;
                    } | null;
                } | null)[] | null;
            };
        } | {
            __typename: "PullRequestReview";
            author: {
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
            state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
            bodyHTML: string;
            submittedAt: string | null;
            comments: {
                totalCount: number;
                nodes: ({
                    path: string;
                    bodyHTML: string;
                } | null)[] | null;
            };
        } | {
            __typename: "PullRequestReviewThread";
        } | {
            __typename: "PullRequestRevisionMarker";
        } | {
            __typename: "ReferencedEvent";
        } | {
            __typename: "RemovedFromMergeQueueEvent";
        } | {
            __typename: "RemovedFromProjectEvent";
        } | {
            __typename: "RenamedTitleEvent";
        } | {
            __typename: "ReopenedEvent";
        } | {
            __typename: "ReviewRequestRemovedEvent";
        } | {
            __typename: "ReviewRequestedEvent";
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
