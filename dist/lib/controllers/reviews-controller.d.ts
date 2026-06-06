import { PullRequestReviewComment, PullRequestReviewThread } from '@octokit/graphql-schema';
import { CommandRegistry, Config, Disposable, TooltipManager, Workspace } from 'atom';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import MultiFilePatch from '../models/patch/multi-file-patch';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';
import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import { Confirm } from '../app';
import { FragmentOf } from '../graphql/index';
export declare const REVIEWS_CONTROLLER_REPOSITORY: import("gql.tada").TadaDocumentNode<{
    [$tada.fragmentRefs]: {
        prCheckoutController_repository: "Repository";
    };
}, {}, {
    fragment: "reviewsController_repository";
    on: "Repository";
    masked: true;
}>;
export declare const REVIEWS_CONTROLLER_VIEWER: import("gql.tada").TadaDocumentNode<{
    id: string;
    login: string;
    avatarUrl: string;
}, {}, {
    fragment: "reviewsController_viewer";
    on: "User";
    masked: true;
}>;
export declare const REVIEWS_CONTROLLER_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    id: string;
    [$tada.fragmentRefs]: {
        prCheckoutController_pullRequest: "PullRequest";
    };
}, {}, {
    fragment: "reviewsController_pullRequest";
    on: "PullRequest";
    masked: true;
}>;
export interface ReviewsControllerProps {
    viewer: FragmentOf<typeof REVIEWS_CONTROLLER_VIEWER>;
    repository: FragmentOf<typeof REVIEWS_CONTROLLER_REPOSITORY>;
    pullRequest: FragmentOf<typeof REVIEWS_CONTROLLER_PULL_REQUEST>;
    summaries: RSAPullRequestReview[];
    commentThreads: Array<{
        thread: PullRequestReviewThread;
        comments: PullRequestReviewComment[];
    }>;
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
