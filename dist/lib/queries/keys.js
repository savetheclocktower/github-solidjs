'use strict';

const KEYS = {
  aggregatedReviewsContainer: prId => ['reviews', 'container', 'aggregated', prId],
  currentPullRequestContainer: (owner, name, ref, limit) => ['github', 'current-pr', 'container', {
    owner,
    name,
    ref,
    limit
  }],
  checkRuns: id => ['issueish', id, 'check-runs'],
  checkSuites: issueish => ['issueish', issueish.number, 'check-suites'],
  checkSuitesAccumulator: id => ['check-suites', 'accumulator', id],
  createDialogContainer: ['dialog', 'create', 'container'],
  homeSelection: id => ['repository', 'home-selection', id],
  githubTabHeaderContainerQuery: ['github', 'tab-header', 'container'],
  issueishDetailContainer: ({
    owner,
    repo,
    issueishNumber
  }) => ['issueish', 'detail', 'container', owner, repo, issueishNumber],
  issueishSearchContainer: query => ['issueish', 'search', 'container', query],
  issueishTooltipItem: url => ['issueish', 'tooltip-item', url],
  pullRequestCommits: url => ['pull-request', 'commits', url],
  pullRequestStatuses: id => ['pull-request', 'statuses', id],
  remoteContainer: (owner, name) => ['remote', 'container', owner, name],
  reviewCommentsAccumulatorInfiniteQuery: id => ['review', 'comments', 'accumulator', id],
  reviewThreadsAccumulatorInfinite: url => ['review', 'threads', 'accumulator', url],
  reviewsContainerQuery: (owner, repo, number) => ['reviews', 'container', owner, repo, number],
  reviewSummariesAccumulator: id => ['review', 'summaries', 'accumulator', id],
  userMentionTooltipItem: username => ['user-mention', 'tooltip-item', username],
  reviewAll: prId => ['review', prId],
  reviewComments: prId => ['review', prId, 'comments'],
  reviewSummaries: prId => ['review', prId, 'summaries'],
  reviewThreads: prId => ['review', prId, 'threads'],
  commentDecorationsForBranch: (host, owner, name, ref) => ['comment-decorations', host, owner, name, ref]
};

exports.KEYS = KEYS;
