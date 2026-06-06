import { CommandRegistry, Config, TooltipManager, Workspace } from 'atom';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';
import { ResultOf, VariablesOf } from '../graphql/index';
interface ReviewsContainerProps {
    endpoint: Endpoint;
    owner: string;
    repo: string;
    number: number;
    workdir: string;
    repository: Repository;
    loginModel: GithubLoginModel;
    workdirContextPool: WorkdirContextPool;
    initThreadID?: string;
    workspace: Workspace;
    config: Config;
    commands: CommandRegistry;
    tooltips: TooltipManager;
    confirm: typeof atom.confirm;
}
export interface ReviewsContainerRepositoryData {
    branches: BranchSet;
    remotes: RemoteSet;
    isAbsent: boolean;
    isLoading: boolean;
    isPresent: boolean;
    isMerging: boolean;
    isRebasing: boolean;
}
export type ReviewsContainerQueryParams = VariablesOf<typeof QUERY>;
export type ReviewsContainerQueryResult = ResultOf<typeof QUERY>;
declare const QUERY: import("gql.tada").TadaDocumentNode<{
    repository: {
        [$tada.fragmentRefs]: {
            reviewsController_repository: "Repository";
        };
        pullRequest: {
            headRefOid: unknown;
            [$tada.fragmentRefs]: {
                aggregatedReviewsContainer_pullRequest: "PullRequest";
            } & {
                reviewsController_pullRequest: "PullRequest";
            };
        } | null;
    } | null;
    viewer: {
        [$tada.fragmentRefs]: {
            reviewsController_viewer: "User";
        };
    };
}, {
    commentCursor?: string | null | undefined;
    commentCount: number;
    threadCursor?: string | null | undefined;
    threadCount: number;
    reviewCursor?: string | null | undefined;
    reviewCount: number;
    prNumber: number;
    repoName: string;
    repoOwner: string;
}, void>;
export default function ReviewsContainer(props: ReviewsContainerProps): import("solid-js").JSX.Element;
export {};
