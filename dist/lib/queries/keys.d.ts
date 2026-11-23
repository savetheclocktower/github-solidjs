import Issueish from '../models/issueish';
export declare const KEYS: {
    aggregatedReviewsContainer: (prId: string) => string[];
    currentPullRequestContainer: (owner: string | undefined | null, name: string | undefined | null, ref: string | undefined | null, limit: number | undefined) => (string | {
        owner: string | null | undefined;
        name: string | null | undefined;
        ref: string | null | undefined;
        limit: number | undefined;
    })[];
    checkRuns: (id: string) => string[];
    checkSuites: (issueish: Issueish) => (string | number)[];
    checkSuitesAccumulator: (id: string) => string[];
    createDialogContainer: string[];
    homeSelection: (id: string) => string[];
    githubTabHeaderContainerQuery: string[];
    issueishDetailContainer: ({ owner, repo, issueishNumber }: {
        owner: string;
        repo: string;
        issueishNumber: number;
    }) => (string | number)[];
    issueishSearchContainer: (query: string) => string[];
    issueishTooltipItem: (url: string) => string[];
    pullRequestCommits: (url: string) => string[];
    pullRequestStatuses: (id: string) => string[];
    remoteContainer: (owner: string, name: string) => string[];
    reviewCommentsAccumulatorInfiniteQuery: (id: string) => string[];
    reviewThreadsAccumulatorInfinite: (url: string) => string[];
    reviewsContainerQuery: (owner: string, repo: string, number: number) => (string | number)[];
    reviewSummariesAccumulator: (id: string) => string[];
    userMentionTooltipItem: (username: string) => string[];
    reviewAll: (prId: string) => string[];
    reviewComments: (prId: string) => string[];
    reviewSummaries: (prId: string) => string[];
    reviewThreads: (prId: string) => string[];
    commentDecorationsForBranch: (host: string, owner: string, name: string, ref: string) => string[];
};
