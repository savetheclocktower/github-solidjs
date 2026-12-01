export function createStatusContextResult(attrs?: {}): {
    id: string;
    context: string;
    description: string;
    state: string;
    targetUrl: any;
    creator: {
        avatarUrl: string;
        login: string;
    };
};
export function createPrStatusesResult(attrs?: {}): {
    __typename: string;
    id: string;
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
        id: string;
    };
    recentCommits: {
        edges: {
            node: {
                id: string;
                commit: {
                    id: string;
                };
            };
        }[];
        nodes?: undefined;
    } | {
        nodes: {
            commit: {
                id: string;
            };
            id: string;
        }[];
        edges?: undefined;
    };
};
export function createPullRequestResult(attrs?: {}): {
    __typename: string;
    id: string;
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
        id: string;
    };
    commits: {
        edges: {
            node: {
                id: string;
                commit: {
                    id: string;
                };
            };
        }[];
        nodes?: undefined;
    } | {
        nodes: {
            commit: {
                id: string;
            };
            id: string;
        }[];
        edges?: undefined;
    };
};
export function createPullRequestsResult(...attrs: any[]): {
    __typename: string;
    id: string;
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
        id: string;
    };
    commits: {
        edges: {
            node: {
                id: string;
                commit: {
                    id: string;
                };
            };
        }[];
        nodes?: undefined;
    } | {
        nodes: {
            commit: {
                id: string;
            };
            id: string;
        }[];
        edges?: undefined;
    };
}[];
export function createPullRequestDetailResult(attrs?: {}): {
    __typename: string;
    id: string;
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
        id: string;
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
                    id: string;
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
        id: string;
        name: string;
        owner: {
            __typename: string;
            id: string;
            login: string;
        };
        url: string;
        sshUrl: string;
    };
    headRepositoryOwner: {
        __typename: string;
        id: string;
        login: string;
    };
    repository: {
        owner: {
            __typename: string;
            id: string;
            login: string;
        };
        id: string;
    };
};
