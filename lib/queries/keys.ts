import Issueish from '../models/issueish';

export const KEYS = {
  aggregatedReviewsContainer: (prId: string) => [
    'reviews',
    'container',
    'aggregated',
    prId
  ],
  currentPullRequestContainer: (
    owner: string | undefined | null,
    name: string | undefined | null,
    ref: string | undefined | null,
    limit: number | undefined
  ) => ['github', 'current-pr', 'container', { owner, name, ref, limit }],
  checkRuns: (id: string) => ['issueish', id, 'check-runs'],
  checkSuites: (issueish: Issueish) => [
    'issueish',
    issueish.number,
    'check-suites'
  ],
  checkSuitesAccumulator: (id: string) => ['check-suites', 'accumulator', id],
  createDialogContainer: ['dialog', 'create', 'container'],
  homeSelection: (id: string) => ['repository', 'home-selection', id],
  githubTabHeaderContainerQuery: ['github', 'tab-header', 'container'],
  issueishDetailContainer: ({
    owner,
    repo,
    issueishNumber
  }: {
    owner: string;
    repo: string;
    issueishNumber: number;
  }) => ['issueish', 'detail', 'container', owner, repo, issueishNumber],
  issueishSearchContainer: (query: string) => [
    'issueish',
    'search',
    'container',
    query
  ],
  issueishTooltipItem: (url: string) => ['issueish', 'tooltip-item', url],
  pullRequestCommits: (url: string) => ['pull-request', 'commits', url],
  pullRequestStatuses: (id: string) => ['pull-request', 'statuses', id],

  remoteContainer: (owner: string, name: string) => [
    'remote',
    'container',
    owner,
    name
  ],
  reviewCommentsAccumulatorInfiniteQuery: (id: string) => [
    'review',
    'comments',
    'accumulator',
    id
  ],
  reviewThreadsAccumulatorInfinite: (url: string) => [
    'review',
    'threads',
    'accumulator',
    url
  ],
  reviewsContainerQuery: (owner: string, repo: string, number: number) => [
    'reviews',
    'container',
    owner,
    repo,
    number
  ],
  reviewSummariesAccumulator: (id: string) => [
    'review',
    'summaries',
    'accumulator',
    id
  ],
  userMentionTooltipItem: (username: string) => [
    'user-mention',
    'tooltip-item',
    username
  ],

  reviewAll: (prId: string) => ['review', prId],
  reviewComments: (prId: string) => ['review', prId, 'comments'],
  reviewSummaries: (prId: string) => ['review', prId, 'summaries'],
  reviewThreads: (prId: string) => ['review', prId, 'threads'],

  commentDecorationsForBranch: (
    host: string,
    owner: string,
    name: string,
    ref: string
  ) => ['comment-decorations', host, owner, name, ref]
};
