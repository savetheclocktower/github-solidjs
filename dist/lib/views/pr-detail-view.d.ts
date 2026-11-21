import type { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { CommandRegistry, Config, KeymapManager, TextEditor, TooltipManager, Workspace } from 'atom';
import { Ref } from 'solid-js';
import EnableableOperation from '../models/enableable-operation';
import { Endpoint } from '../models/endpoint';
import Repository from '../models/repository';
import { IssueishDetailControllerProps } from '../controllers/issueish-detail-controller';
import { FragmentOf } from '../graphql/index';
import { SubTab } from '../items/issueish-detail-item';
import { ItemType } from './multi-file-patch-view';
export declare const PR_DETAIL_VIEW_REPOSITORY: import("gql.tada").TadaDocumentNode<{
    __typename: "Repository";
    id: string;
    name: string;
    owner: {
        __typename?: "Organization" | undefined;
        login: string;
    } | {
        __typename?: "User" | undefined;
        login: string;
    };
}, {}, {
    fragment: "prDetailView_repository";
    on: "Repository";
    masked: false;
}>;
export declare const PR_DETAIL_VIEW_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    id: string;
    __typename: "PullRequest";
    url: string;
    isCrossRepository: boolean;
    changedFiles: number;
    state: "OPEN" | "CLOSED" | "MERGED";
    number: number;
    title: string;
    bodyHTML: string;
    baseRefName: string;
    headRefName: string;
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
                                        node: {
                                            id: string;
                                            status: "PENDING" | "COMPLETED" | "IN_PROGRESS" | "QUEUED" | "REQUESTED" | "WAITING";
                                            conclusion: "FAILURE" | "SUCCESS" | "ACTION_REQUIRED" | "CANCELLED" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "TIMED_OUT" | null;
                                            name: string;
                                            title: string | null;
                                            summary: string | null;
                                            permalink: string;
                                            detailsUrl: string | null;
                                        } | null;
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
}, {}, {
    fragment: "prDetailView_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
interface PullRequestDetailViewProps {
    repository: FragmentOf<typeof PR_DETAIL_VIEW_REPOSITORY>;
    pullRequest: FragmentOf<typeof PR_DETAIL_VIEW_PULL_REQUEST>;
    localRepository: Repository;
    checkoutOperation: EnableableOperation;
    workdirPath?: string;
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
    openCommit(commit: {
        sha: string;
    }): Promise<object>;
    openReviews(): Promise<object>;
    switchToIssueish(owner: string, name: string, number: number): Promise<void>;
    destroy(): void;
    itemType: ItemType;
    refEditor: Ref<TextEditor>;
    initChangedFilePath?: string;
    initChangedFilePosition?: SubTab;
    selectedTab: number;
    onTabSelected: IssueishDetailControllerProps['onTabSelected'];
    onOpenFilesTab: IssueishDetailControllerProps['onOpenFilesTab'];
}
export default function PullRequestDetailView(props: PullRequestDetailViewProps): import("solid-js").JSX.Element;
export {};
