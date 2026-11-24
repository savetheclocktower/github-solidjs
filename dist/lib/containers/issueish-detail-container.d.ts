import { Disposable, TextEditor } from 'atom';
import { Endpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import LocalRepository from '../models/repository';
import { ResultOf, VariablesOf } from '../graphql/index';
import { OpenFilesTabEvent, SubTab } from '../items/issueish-detail-item';
import { RefCallback } from '../utils/types';
import { ItemType } from '../views/multi-file-patch-view';
declare const QUERY: import("gql.tada").TadaDocumentNode<{
    repository: {
        issueish: ({
            __typename: "PullRequest";
            id: string;
            url: string;
            reviews: {
                pageInfo: {
                    hasNextPage: boolean;
                    endCursor: string | null;
                };
                edges: ({
                    cursor: string;
                    node: {
                        id: string;
                        body: string;
                        bodyHTML: string;
                        state: "PENDING" | "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";
                        submittedAt: string | null;
                        lastEditedAt: string | null;
                        url: string;
                        author: {
                            __typename?: "Bot" | undefined;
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
                        } | {
                            __typename?: "EnterpriseUserAccount" | undefined;
                            login: string;
                            avatarUrl: string;
                            url: string;
                        } | null;
                        viewerCanUpdate: boolean;
                        authorAssociation: "COLLABORATOR" | "CONTRIBUTOR" | "FIRST_TIMER" | "FIRST_TIME_CONTRIBUTOR" | "MANNEQUIN" | "MEMBER" | "NONE" | "OWNER";
                        __typename?: "PullRequestReview" | undefined;
                        reactionGroups: {
                            content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                            viewerHasReacted: boolean;
                            reactors: {
                                totalCount: number;
                            };
                        }[] | null;
                        viewerCanReact: boolean;
                    } | null;
                } | null)[] | null;
            } | null;
            reviewThreads: {
                pageInfo: {
                    hasNextPage: boolean;
                    endCursor: string | null;
                };
                edges: ({
                    cursor: string;
                    node: {
                        id: string;
                        isResolved: boolean;
                        resolvedBy: ({
                            login: string;
                        } & {
                            login: string;
                        }) | null;
                        viewerCanResolve: boolean;
                        viewerCanUnresolve: boolean;
                        __typename: "PullRequestReviewThread";
                        diffSide: "LEFT" | "RIGHT";
                        line: number | null;
                        startLine: number | null;
                        originalLine: number | null;
                        comments: {
                            pageInfo: {
                                hasNextPage: boolean;
                                endCursor: string | null;
                            };
                            edges: ({
                                cursor: string;
                                node: {
                                    id: string;
                                    author: {
                                        __typename?: "Bot" | undefined;
                                        avatarUrl: string;
                                        login: string;
                                        url: string;
                                    } | {
                                        __typename?: "Mannequin" | undefined;
                                        avatarUrl: string;
                                        login: string;
                                        url: string;
                                    } | {
                                        __typename?: "Organization" | undefined;
                                        avatarUrl: string;
                                        login: string;
                                        url: string;
                                    } | {
                                        __typename?: "User" | undefined;
                                        avatarUrl: string;
                                        login: string;
                                        url: string;
                                    } | {
                                        __typename?: "EnterpriseUserAccount" | undefined;
                                        avatarUrl: string;
                                        login: string;
                                        url: string;
                                    } | null;
                                    bodyHTML: string;
                                    body: string;
                                    isMinimized: boolean;
                                    state: "PENDING" | "SUBMITTED";
                                    viewerCanReact: boolean;
                                    viewerCanUpdate: boolean;
                                    path: string;
                                    position: number | null;
                                    createdAt: string;
                                    lastEditedAt: string | null;
                                    url: string;
                                    authorAssociation: "COLLABORATOR" | "CONTRIBUTOR" | "FIRST_TIMER" | "FIRST_TIME_CONTRIBUTOR" | "MANNEQUIN" | "MEMBER" | "NONE" | "OWNER";
                                    line: number | null;
                                    originalLine: number | null;
                                    startLine: number | null;
                                    originalStartLine: number | null;
                                    outdated: boolean;
                                    __typename?: "PullRequestReviewComment" | undefined;
                                    reactionGroups: {
                                        content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                                        viewerHasReacted: boolean;
                                        reactors: {
                                            totalCount: number;
                                        };
                                    }[] | null;
                                } | null;
                            } | null)[] | null;
                        };
                    } | null;
                } | null)[] | null;
            };
        } & {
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
            state: "CLOSED" | "OPEN" | "MERGED";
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
            } | {
                __typename?: "EnterpriseUserAccount" | undefined;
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
                                state: "PENDING" | "FAILURE" | "SUCCESS" | "ERROR" | "EXPECTED";
                                contexts: {
                                    id: string;
                                    state: "PENDING" | "FAILURE" | "SUCCESS" | "ERROR" | "EXPECTED";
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
                                        status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                                        conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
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
        }) | ({
            __typename: "Issue";
        } & {
            __typename: "Issue";
            title: string;
            number: number;
            id: string;
            url: string;
            state: "CLOSED" | "OPEN";
            bodyHTML: string;
            author: {
                __typename?: "Bot" | undefined;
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
            } | {
                __typename?: "EnterpriseUserAccount" | undefined;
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
            reactionGroups: {
                content: "CONFUSED" | "EYES" | "HEART" | "HOORAY" | "LAUGH" | "ROCKET" | "THUMBS_DOWN" | "THUMBS_UP";
                viewerHasReacted: boolean;
                reactors: {
                    totalCount: number;
                };
            }[] | null;
            viewerCanReact: boolean;
        }) | null;
        __typename: "Repository";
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
    } | null;
}, {
    checkRunCursor?: string | null | undefined;
    checkRunCount: number;
    checkSuiteCursor?: string | null | undefined;
    checkSuiteCount: number;
    commentCursor?: string | null | undefined;
    commentCount: number;
    threadCursor?: string | null | undefined;
    threadCount: number;
    reviewCursor?: string | null | undefined;
    reviewCount: number;
    commitCursor?: string | null | undefined;
    commitCount: number;
    timelineCursor?: string | null | undefined;
    timelineCount: number;
    issueishNumber: number;
    repoName: string;
    repoOwner: string;
}, void>;
export type QueryResult = ResultOf<typeof QUERY>;
export type QueryParams = VariablesOf<typeof QUERY>;
interface IssueishDetailContainerProps {
    endpoint: Endpoint;
    owner: string;
    repo: string;
    issueishNumber: number;
    initChangedFilePath?: string;
    initChangedFilePosition?: number;
    selectedTab: SubTab;
    onTabSelected(newSubTab: SubTab): unknown;
    onOpenFilesTab(callback: (event: OpenFilesTabEvent) => unknown): Disposable;
    repository: LocalRepository;
    loginModel: GithubLoginModel;
    switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
    onTitleChange(newTitle: string): void;
    destroy(): void;
    itemType: ItemType;
    refEditor: RefCallback<TextEditor>;
}
export default function IssueishDetailContainer(props: IssueishDetailContainerProps): import("solid-js").JSX.Element;
export declare enum LoadState {
    TOKEN_LOADING = 0,
    TOKEN_LOADED = 1,
    TOKEN_ERROR = 2,
    TOKEN_UNAUTHENTICATED = 3,
    TOKEN_INSUFFICIENT = 4,
    REPO_DATA_LOADING = 8,
    REPO_DATA_LOADED = 9,
    REPO_DATA_ERROR = 10
}
export {};
