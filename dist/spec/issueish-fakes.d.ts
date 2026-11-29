/** A pull request search result whose latest commit has `states` contexts. */
export declare function pullRequestResult({ number, states }: {
    number: number;
    states: string[] | null;
}): {
    number: number;
    title: string;
    url: string;
    author: {
        login: string;
        avatarUrl: string;
    };
    createdAt: string;
    headRefName: string;
    repository: {
        id: string;
        name: string;
        owner: {
            login: string;
        };
    };
    commits: {
        nodes: {
            commit: {
                status: {
                    contexts: {
                        id: string;
                        state: string;
                    }[];
                } | null;
                checkSuites: {
                    pageInfo: {
                        hasNextPage: boolean;
                        endCursor: null;
                    };
                    edges: never[];
                };
            };
        }[];
    };
};
