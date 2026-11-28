export declare const PR: {
    id: string;
    url: string;
};
export declare function page<T>(nodes: T[], { hasNextPage, endCursor }?: {
    hasNextPage?: boolean | undefined;
    endCursor?: string | null | undefined;
}): {
    pageInfo: {
        hasNextPage: boolean;
        endCursor: string | null;
    };
    edges: {
        cursor: string;
        node: T;
    }[];
};
export declare function review(id: string, submittedAt?: string, overrides?: object): {
    __typename: string;
    id: string;
    body: string;
    bodyHTML: string;
    state: string;
    submittedAt: string;
    lastEditedAt: null;
    url: string;
    author: null;
    viewerCanUpdate: boolean;
    authorAssociation: string;
    reactionGroups: never[];
};
export declare function thread(id: string, overrides?: object): {
    __typename: string;
    id: string;
    isResolved: boolean;
    resolvedBy: null;
    viewerCanResolve: boolean;
    viewerCanUnresolve: boolean;
    diffSide: string;
    comments: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: {
            cursor: string;
            node: never;
        }[];
    };
};
export declare function comment(id: string, overrides?: object): {
    __typename: string;
    id: string;
    author: null;
    bodyHTML: string;
    body: string;
    isMinimized: boolean;
    state: string;
    viewerCanReact: boolean;
    viewerCanUpdate: boolean;
    path: string;
    position: number;
    line: null;
    createdAt: string;
    lastEditedAt: null;
    url: string;
    authorAssociation: string;
    reactionGroups: never[];
};
export declare const reviewsResponse: (reviews: object[], options?: Parameters<typeof page>[1]) => {
    data: {
        pullRequest: {
            __typename: string;
            id: string;
            reviews: {
                pageInfo: {
                    hasNextPage: boolean;
                    endCursor: string | null;
                };
                edges: {
                    cursor: string;
                    node: object;
                }[];
            };
        };
    };
};
export declare const threadsResponse: (threads: object[], options?: Parameters<typeof page>[1]) => {
    data: {
        resource: {
            __typename: string;
            reviewThreads: {
                pageInfo: {
                    hasNextPage: boolean;
                    endCursor: string | null;
                };
                edges: {
                    cursor: string;
                    node: object;
                }[];
            };
        };
    };
};
export declare const commentsResponse: (threadId: string, comments: object[]) => {
    data: {
        node: {
            comments: {
                pageInfo: {
                    hasNextPage: boolean;
                    endCursor: string | null;
                };
                edges: {
                    cursor: string;
                    node: object;
                }[];
            };
            __typename: string;
            id: string;
            isResolved: boolean;
            resolvedBy: null;
            viewerCanResolve: boolean;
            viewerCanUnresolve: boolean;
            diffSide: string;
        };
    };
};
/** A response to `reviewsContainerQuery` for `PR`, with no reviews or threads. */
export declare function reviewsContainerResponse(overrides?: {
    pullRequest?: object;
    viewer?: object;
}): {
    data: {
        repository: {
            __typename: string;
            name: string;
            owner: {
                login: string;
            };
            pullRequest: {
                __typename: string;
                id: string;
                url: string;
                number: number;
                headRefOid: string;
                headRefName: string;
                headRepository: {
                    name: string;
                    url: string;
                    sshUrl: string;
                    owner: {
                        login: string;
                    };
                };
                reviews: {
                    pageInfo: {
                        hasNextPage: boolean;
                        endCursor: string | null;
                    };
                    edges: {
                        cursor: string;
                        node: never;
                    }[];
                };
                reviewThreads: {
                    pageInfo: {
                        hasNextPage: boolean;
                        endCursor: string | null;
                    };
                    edges: {
                        cursor: string;
                        node: never;
                    }[];
                };
            };
        };
        viewer: {
            id: string;
            login: string;
            avatarUrl: string;
        };
    };
};
/** A small diff of one file, as the REST API returns a pull request's. */
export declare const PR_DIFF: string;
/** Answers diff requests with `PR_DIFF`. */
export declare const diffResponse: () => Response;
