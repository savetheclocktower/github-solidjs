import { CommandRegistry, Config, Disposable, TooltipManager, Workspace } from 'atom';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import MultiFilePatch from '../models/patch/multi-file-patch';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';
import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { Confirm } from '../app';
import { FragmentOf } from '../graphql/index';
export declare const REVIEWS_CONTROLLER_REPOSITORY: import("gql.tada").TadaDocumentNode<{
    name: string;
    owner: {
        __typename?: "Organization" | undefined;
        login: string;
    } | {
        __typename?: "User" | undefined;
        login: string;
    };
}, {}, {
    fragment: "reviewsController_repository";
    on: "Repository";
    masked: false;
}>;
export declare const REVIEWS_CONTROLLER_VIEWER: import("gql.tada").TadaDocumentNode<{
    id: string;
    login: string;
    avatarUrl: string;
}, {}, {
    fragment: "reviewsController_viewer";
    on: "User";
    masked: false;
}>;
export declare const REVIEWS_CONTROLLER_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    id: string;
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
}, {}, {
    fragment: "reviewsController_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
export interface ReviewsControllerProps {
    viewer: FragmentOf<typeof REVIEWS_CONTROLLER_VIEWER>;
    repository: FragmentOf<typeof REVIEWS_CONTROLLER_REPOSITORY>;
    pullRequest: FragmentOf<typeof REVIEWS_CONTROLLER_PULL_REQUEST>;
    summaries: RSAPullRequestReview[];
    commentThreads: RCAGroupedCommentsByThread;
    refetch(): Disposable | void;
    workdirContextPool: WorkdirContextPool;
    localRepository: Repository;
    isAbsent: boolean;
    isLoading: boolean;
    isPresent: boolean;
    isMerging: boolean;
    isRebasing: boolean;
    branches: BranchSet;
    remotes: RemoteSet;
    multiFilePatch: MultiFilePatch;
    initThreadID?: string;
    commentTranslations?: Map<string, {
        rawPositions: Set<number>;
        diffToFilePosition: Map<number, number>;
        fileTranslations: null | Map<number, {
            newPosition: number;
        }>;
        digest: string;
    }>;
    endpoint: Endpoint;
    owner: string;
    repo: string;
    number: number;
    workdir: string;
    commands: CommandRegistry;
    config: Config;
    confirm: Confirm;
    tooltips: TooltipManager;
    workspace: Workspace;
}
export default function ReviewsController(props: ReviewsControllerProps): import("solid-js").JSX.Element;
