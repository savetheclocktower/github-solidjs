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
        name: string;
        owner: {
            __typename?: "Organization" | undefined;
            login: string;
        } | {
            __typename?: "User" | undefined;
            login: string;
        };
        pullRequest: {
            id: string;
            headRefOid: string;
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
            __typename: "PullRequest";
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
                                        __typename?: "EnterpriseUserAccount" | undefined;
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
        } | null;
    } | null;
    viewer: {
        id: string;
        login: string;
        avatarUrl: string;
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
