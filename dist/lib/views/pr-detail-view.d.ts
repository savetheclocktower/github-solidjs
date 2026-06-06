import { PullRequestReviewComment, PullRequestReviewThread } from '@octokit/graphql-schema';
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
    fragment: "prDetailView_repository";
    on: "Repository";
    masked: true;
}>;
export declare const PR_DETAIL_VIEW_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    id: string;
    __typename: "PullRequest";
    url: string;
    isCrossRepository: boolean;
    changedFiles: number;
    state: "CLOSED" | "OPEN" | "MERGED";
    number: number;
    title: string;
    bodyHTML: unknown;
    baseRefName: string;
    headRefName: string;
    countedCommits: {
        totalCount: number;
    };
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
        __typename?: "Organization" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | {
        __typename?: "Mannequin" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | {
        __typename?: "EnterpriseUserAccount" | undefined;
        login: string;
        avatarUrl: string;
        url: string;
    } | null;
    [$tada.fragmentRefs]: {
        prCommitsView_pullRequest: "PullRequest";
    } & {
        prStatusesView_pullRequest: "PullRequest";
    } & {
        emojiReactionsController_reactable: "Reactable";
    };
}, {}, {
    fragment: "prDetailView_pullRequest";
    on: "PullRequest";
    masked: true;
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
    reviewCommentThreads: Array<{
        thread: PullRequestReviewThread;
        comments: PullRequestReviewComment[];
    }>;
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
