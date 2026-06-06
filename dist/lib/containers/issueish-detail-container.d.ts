import { CommandRegistry, Config, Disposable, KeymapManager, TextEditor, TooltipManager, Workspace } from 'atom';
import { Ref } from 'solid-js';
import { Endpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import LocalRepository from '../models/repository';
import { ResultOf, VariablesOf } from '../graphql/index';
import { OpenFilesTabEvent, SubTab } from '../items/issueish-detail-item';
import { ItemType } from '../views/multi-file-patch-view';
declare const QUERY: import("gql.tada").TadaDocumentNode<{
    repository: {
        issueish: {
            __typename: "Issue";
        } | {
            __typename: "PullRequest";
            id: string;
            [$tada.fragmentRefs]: {
                aggregatedReviewsContainer_pullRequest: "PullRequest";
            };
        } | null;
        [$tada.fragmentRefs]: {
            issueishDetailController_repository: "Repository";
        };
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
    commands: CommandRegistry;
    config: Config;
    keymaps: KeymapManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
    onTitleChange(newTitle: string): void;
    destroy(): void;
    itemType: ItemType;
    refEditor: Ref<TextEditor>;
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
