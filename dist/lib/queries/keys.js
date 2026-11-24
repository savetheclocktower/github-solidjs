'use strict';

const KEYS = {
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
  reviewsContainerQuery: (owner, repo, number) => ['reviews', 'container', owner, repo, number],
  userMentionTooltipItem: username => ['user-mention', 'tooltip-item', username],
  // Everything about one pull request's reviews, so a mutation can refetch it
  // all by invalidating `reviewAll(prId)`.
  reviewAll: prId => ['review', prId],
  reviewComments: prId => ['review', prId, 'comments'],
  reviewThreadComments: (prId, threadId) => ['review', prId, 'comments', threadId],
  reviewSummaries: prId => ['review', prId, 'summaries'],
  reviewThreads: prId => ['review', prId, 'threads'],
  commentDecorationsForBranch: (host, owner, name, ref) => ['comment-decorations', host, owner, name, ref],
  timeline: url => ['timeline', url],
  /** Every timeline; for invalidating them all on refresh. */
  timelineAll: () => ['timeline']
};

exports.KEYS = KEYS;
