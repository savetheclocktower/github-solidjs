export function createStatusContextResult(attrs?: {}): {
    id: any;
    context: any;
    description: any;
    state: any;
    targetUrl: any;
    creator: {
        avatarUrl: any;
        login: any;
    };
};
export function createPrStatusesResult(attrs?: {}): {
    __typename: string;
    id: any;
    number: number;
    title: string;
    url: string;
    author: {
        __typename: string;
        login: string;
        avatarUrl: string;
        id: string;
    };
    createdAt: string;
    headRefName: string;
    repository: {
        id: any;
    };
    recentCommits: {
        edges: {
            node: {
                id: any;
                commit: {
                    id: any;
                };
            };
        }[];
        nodes?: undefined;
    } | {
        nodes: {
            commit: {
                id: any;
            };
            id: any;
        }[];
        edges?: undefined;
    };
};
export function createPullRequestResult(attrs?: {}): {
    __typename: string;
    id: any;
    number: number;
    title: string;
    url: string;
    author: {
        __typename: string;
        login: string;
        avatarUrl: string;
        id: string;
    };
    createdAt: string;
    headRefName: string;
    repository: {
        id: any;
    };
    commits: {
        edges: {
            node: {
                id: any;
                commit: {
                    id: any;
                };
            };
        }[];
        nodes?: undefined;
    } | {
        nodes: {
            commit: {
                id: any;
            };
            id: any;
        }[];
        edges?: undefined;
    };
};
export function createPullRequestsResult(...attrs: any[]): {
    __typename: string;
    id: any;
    number: number;
    title: string;
    url: string;
    author: {
        __typename: string;
        login: string;
        avatarUrl: string;
        id: string;
    };
    createdAt: string;
    headRefName: string;
    repository: {
        id: any;
    };
    commits: {
        edges: {
            node: {
                id: any;
                commit: {
                    id: any;
                };
            };
        }[];
        nodes?: undefined;
    } | {
        nodes: {
            commit: {
                id: any;
            };
            id: any;
        }[];
        edges?: undefined;
    };
}[];
export function createPullRequestDetailResult(attrs?: {}): {
    __typename: string;
    id: any;
    title: string;
    number: number;
    countedCommits: {
        totalCount: number;
    };
    changedFiles: number;
    state: string;
    bodyHTML: string;
    baseRefName: string;
    author: {
        __typename: string;
        id: any;
        login: string;
        avatarUrl: string;
        url: string;
    };
    url: string;
    reactionGroups: never[];
    recentCommits: {
        edges: {
            node: {
                commit: {
                    id: any;
                    status: null;
                };
                id: string;
            };
        }[];
    };
    timeline: {
        pageInfo: {
            endCursor: string;
            hasNextPage: boolean;
        };
        edges: never[];
    };
    headRefName: string;
    headRepository: {
        id: any;
        name: string;
        owner: {
            __typename: string;
            id: any;
            login: string;
        };
        url: string;
        sshUrl: string;
    };
    headRepositoryOwner: {
        __typename: string;
        id: any;
        login: string;
    };
    repository: {
        owner: {
            __typename: string;
            id: any;
            login: string;
        };
        id: any;
    };
};
