import { PullRequestReviewComment, PullRequestReviewThread } from '@octokit/graphql-schema';
import { CommandRegistry, Config, Disposable, KeymapManager, TextEditor, TooltipManager, Workspace } from 'atom';
import { Ref } from 'solid-js';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import { FragmentOf } from '../graphql/index';
import { OpenFilesTabEvent, SubTab } from '../items/issueish-detail-item';
import { ItemType } from '../views/multi-file-patch-view';
export declare const ISSUEISH_DETAIL_CONTROLLER_REPOSITORY: import("gql.tada").TadaDocumentNode<{
    [$tada.fragmentRefs]: {
        issueDetailView_repository: "Repository";
    } & {
        prCheckoutController_repository: "Repository";
    } & {
        prDetailView_repository: "Repository";
    };
    name: string;
    owner: {
        __typename?: "User" | undefined;
        login: string;
    } | {
        __typename?: "Organization" | undefined;
        login: string;
    };
    issueish: {
        __typename: "Issue";
        title: string;
        number: number;
        [$tada.fragmentRefs]: {
            issueDetailView_issue: "Issue";
        };
    } | {
        __typename: "PullRequest";
        title: string;
        number: number;
        [$tada.fragmentRefs]: {
            prCheckoutController_pullRequest: "PullRequest";
        } & {
            prDetailView_pullRequest: "PullRequest";
        };
    } | null;
}, {}, {
    fragment: "issueishDetailController_repository";
    on: "Repository";
    masked: true;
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
