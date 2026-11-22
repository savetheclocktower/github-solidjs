import { CommandRegistry, Config, Disposable, KeymapManager, TextEditor, TooltipManager, Workspace } from 'atom';
import { Ref } from 'solid-js';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import type { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { FragmentOf } from '../graphql/index';
import { OpenFilesTabEvent, SubTab } from '../items/issueish-detail-item';
import { ItemType } from '../views/multi-file-patch-view';
export declare const ISSUEISH_DETAIL_CONTROLLER_REPOSITORY: import("gql.tada").TadaDocumentNode<{
    id: string;
    name: string;
    owner: ({
        __typename?: "Organization" | undefined;
        login: string;
    } | {
        __typename?: "User" | undefined;
        login: string;
    }) & ({
        __typename?: "Organization" | undefined;
        login: string;
    } | {
        __typename?: "User" | undefined;
        login: string;
    });
    __typename: "Repository";
    issueish: {
        __typename: "PullRequest";
        title: string;
        number: number;
        headRefName: string;
        headRepository: {
            name: string;
            url: string;
            sshUrl: string;
            owner: {
                __typename?: "Organization" | undefined;
                login: string;
            } | {
                __typename?: "User" | undefined;
                login: string;
            };
        } | null;
        id: string;
        url: string;
        isCrossRepository: boolean;
        changedFiles: number;
        state: "OPEN" | "CLOSED" | "MERGED";
        bodyHTML: string;
        baseRefName: string;
        countedCommits: {
            totalCount: number;
        };
        author: {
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
        } | {
            __typename?: "User" | undefined;
            login: string;
            avatarUrl: string;
            url: string;
        } | null;
        commits: {
            pageInfo: {
                endCursor: string | null;
                hasNextPage: boolean;
            };
            edges: ({
                cursor: string;
                node: {
                    commit: {
                        id: string;
                        committer: {
                            avatarUrl: string;
                            name: string | null;
                            date: string | null;
                        } | null;
                        messageHeadline: string;
                        messageBody: string;
                        shortSha: string;
                        sha: string;
                        url: string;
                    };
                } | null;
            } | null)[] | null;
        };
        recentCommits: {
            edges: ({
                node: {
                    commit: {
                        status: {
                            state: "ERROR" | "EXPECTED" | "FAILURE" | "PENDING" | "SUCCESS";
                            contexts: {
                                id: string;
                                state: "ERROR" | "EXPECTED" | "FAILURE" | "PENDING" | "SUCCESS";
                                context: string;
                                description: string | null;
                                targetUrl: string | null;
                            }[];
                        } | null;
                        id: string;
                        checkSuites: {
                            pageInfo: {
                                hasNextPage: boolean;
                                endCursor: string | null;
                            };
                            edges: ({
                                cursor: string;
                                node: {
                                    id: string;
                                    status: "PENDING" | "COMPLETED" | "IN_PROGRESS" | "QUEUED" | "REQUESTED" | "WAITING";
                                    conclusion: "FAILURE" | "SUCCESS" | "ACTION_REQUIRED" | "CANCELLED" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "TIMED_OUT" | null;
                                    app: {
                                        name: string;
                                    } | null;
                                    checkRuns: {
                                        pageInfo: {
                                            hasNextPage: boolean;
                                            endCursor: string | null;
                                        };
                                        edges: ({
                                            cursor: string;
                                            node: any | null;
                                        } | null)[] | null;
                                    } | null;
                                } | null;
                            } | null)[] | null;
                        } | null;
                    };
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
    } | {
        __typename: "Issue";
        title: string;
        number: number;
        id: string;
        url: string;
        state: "OPEN" | "CLOSED";
        bodyHTML: string;
        author: {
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
        } | {
            __typename?: "User" | undefined;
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
                    } | {
                        __typename?: "User" | undefined;
                        login: string;
                        avatarUrl: string;
                    } | null;
                    source: ({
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
                    } | {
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
                    }) & ({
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
                    });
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
                    } | {
                        __typename?: "User" | undefined;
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
        reactionGroups: {
            content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
            viewerHasReacted: boolean;
            reactors: {
                totalCount: number;
            };
        }[] | null;
        viewerCanReact: boolean;
    } | null;
}, {}, {
    fragment: "issueishDetailController_repository";
    on: "Repository";
    masked: false;
}>;
export interface IssueishDetailControllerProps {
    repository: FragmentOf<typeof ISSUEISH_DETAIL_CONTROLLER_REPOSITORY>;
    localRepository: Repository;
    branches: BranchSet;
    remotes: RemoteSet;
    isMerging: boolean;
    isRebasing: boolean;
    isAbsent: boolean;
    isLoading: boolean;
    isPresent: boolean;
    workdirPath?: string;
    issueishNumber: number;
    reviewCommentsLoading: boolean;
    reviewCommentsTotalCount: number;
    reviewCommentsResolvedCount: number;
    reviewCommentThreads: RCAGroupedCommentsByThread;
    endpoint: Endpoint;
    commands: CommandRegistry;
    config: Config;
    keymaps: KeymapManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    onTitleChange(newTitle: string): void;
    switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
    destroy(): void;
    itemType: ItemType;
    refEditor: Ref<TextEditor>;
    initChangedFilePath?: string;
    initChangedFilePosition?: number;
    selectedTab: SubTab;
    onTabSelected(index: SubTab): unknown;
    onOpenFilesTab(callback: (event: OpenFilesTabEvent) => unknown): Disposable;
}
export default function IssueishDetailController(props: IssueishDetailControllerProps): import("solid-js").JSX.Element;
