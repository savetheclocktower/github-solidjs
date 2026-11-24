import Issueish from '../models/issueish';
export declare const KEYS: {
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
    reviewsContainerQuery: (owner: string, repo: string, number: number) => (string | number)[];
    userMentionTooltipItem: (username: string) => string[];
    reviewAll: (prId: string) => string[];
    reviewComments: (prId: string) => string[];
    reviewThreadComments: (prId: string, threadId: string) => string[];
    reviewSummaries: (prId: string) => string[];
    reviewThreads: (prId: string) => string[];
    commentDecorationsForBranch: (host: string, owner: string, name: string, ref: string) => string[];
    timeline: (url: string) => string[];
    /** Every timeline; for invalidating them all on refresh. */
    timelineAll: () => string[];
};
