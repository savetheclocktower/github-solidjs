export function issueishPaneItemProps(overrides?: {}): {
    loginModel: GithubLoginModel;
    workdirContextPool: WorkdirContextPool;
};
export function issueishDetailContainerProps(overrides?: {}): {
    endpoint: import("../../../lib/models/endpoint").Endpoint;
    owner: string;
    repo: string;
    issueishNumber: number;
    loginModel: GithubLoginModel;
    switchToIssueish: () => void;
    onTitleChange: () => void;
    workspace: {};
    commands: {};
    keymaps: {};
    tooltips: {};
    config: {};
    destroy: () => void;
    itemType: typeof IssueishDetailItem;
};
export function issueishDetailControllerProps(opts: any, overrides?: {}): {
    repository: {
        name: any;
        owner: {
            login: any;
        };
        pullRequest: {
            id: string;
            __typename: any;
            title: any;
            url: string;
            bodyHTML: any;
            number: any;
            state: any;
            countedCommits: {
                totalCount: any;
            };
            isCrossRepository: any;
            changedFiles: any;
            baseRefName: any;
            headRefName: any;
            headRepository: {
                name: any;
                owner: {
                    login: any;
                };
                url: string;
                sshUrl: string;
            };
            author: null;
            reactionGroups: any;
        } | null;
        issue: {
            id: string;
            __typename: any;
            title: any;
            url: string;
            bodyHTML: any;
            number: any;
            state: any;
            headRepository: {
                name: any;
                owner: {
                    login: any;
                };
                url: string;
                sshUrl: string;
            };
            author: null;
            reactionGroups: any;
        } | null;
    };
    issueishNumber: any;
    branches: BranchSet;
    remotes: RemoteSet;
    isMerging: boolean;
    isRebasing: boolean;
    isAbsent: boolean;
    isLoading: boolean;
    isPresent: boolean;
    fetch: () => void;
    checkout: () => void;
    pull: () => void;
    addRemote: () => void;
    onTitleChange: () => void;
    switchToIssueish: () => void;
    workdirPath: string;
};
export function pullRequestDetailViewProps(opts: any, overrides?: {}): {
    relay: {
        refetch: any;
    };
    repository: {
        id: string;
        name: any;
        owner: {
            login: any;
        };
    };
    pullRequest: {
        id: string;
        __typename: any;
        title: any;
        url: string;
        bodyHTML: any;
        number: any;
        state: any;
        countedCommits: {
            totalCount: any;
        };
        isCrossRepository: any;
        changedFiles: any;
        baseRefName: any;
        headRefName: any;
        headRepository: {
            name: any;
            owner: {
                login: any;
            };
            url: string;
            sshUrl: string;
        };
        author: null;
        reactionGroups: any;
    };
    checkoutOp: EnableableOperation<unknown>;
    switchToIssueish: () => void;
    destroy: () => void;
    openCommit: () => void;
    openReviews: () => void;
    workspace: {};
    commands: {};
    keymaps: {};
    tooltips: {};
    config: {};
    localRepository: {};
    token: any;
    endpoint: {
        getGraphQLRoot: () => void;
        getRestRoot: () => void;
        getRestURI: () => void;
    };
    itemType: typeof IssueishDetailItem;
    selectedTab: number;
    onTabSelected: () => void;
    onOpenFilesTab: () => void;
    refEditor: any;
};
export function issueDetailViewProps(opts: any, overrides?: {}): {
    relay: {
        refetch: any;
    };
    repository: {
        id: string;
        name: any;
        owner: {
            login: any;
        };
    };
    issue: {
        id: string;
        __typename: any;
        title: any;
        url: string;
        bodyHTML: any;
        number: any;
        state: any;
        headRepository: {
            name: any;
            owner: {
                login: any;
            };
            url: string;
            sshUrl: string;
        };
        author: null;
        reactionGroups: any;
    };
    switchToIssueish: () => void;
    reportRelayError: () => void;
};
import GithubLoginModel from '../../../lib/models/github-login-model';
import WorkdirContextPool from '../../../lib/models/workdir-context-pool';
import IssueishDetailItem from '../../../lib/items/issueish-detail-item';
import BranchSet from '../../../lib/models/branch-set';
import RemoteSet from '../../../lib/models/remote-set';
import EnableableOperation from '../../../lib/models/enableable-operation';
