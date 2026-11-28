// Fake GitHub data for the review specs.

export const PR = { id: 'pr0', url: 'https://github.com/atom/github/pull/1' };

export function page<T>(nodes: T[], { hasNextPage = false, endCursor = null as string | null } = {}) {
  return { pageInfo: { hasNextPage, endCursor }, edges: nodes.map((node, i) => ({ cursor: `c${i}`, node })) };
}

export function review(id: string, submittedAt = '2019-01-01T00:00:00Z', overrides: object = {}) {
  return {
    __typename: 'PullRequestReview',
    id,
    body: '',
    bodyHTML: '',
    state: 'COMMENTED',
    submittedAt,
    lastEditedAt: null,
    url: `https://github.com/r/${id}`,
    author: null,
    viewerCanUpdate: false,
    authorAssociation: 'NONE',
    reactionGroups: [],
    ...overrides
  };
}

export function thread(id: string, overrides: object = {}) {
  return {
    __typename: 'PullRequestReviewThread',
    id,
    isResolved: false,
    resolvedBy: null,
    viewerCanResolve: true,
    viewerCanUnresolve: false,
    diffSide: 'RIGHT',
    comments: page([]),
    ...overrides
  };
}

export function comment(id: string, overrides: object = {}) {
  return {
    __typename: 'PullRequestReviewComment',
    id,
    author: null,
    bodyHTML: '',
    body: '',
    isMinimized: false,
    state: 'SUBMITTED',
    viewerCanReact: false,
    viewerCanUpdate: false,
    path: 'file.txt',
    position: 1,
    line: null,
    createdAt: '2019-01-01T10:00:00Z',
    lastEditedAt: null,
    url: `https://github.com/c/${id}`,
    authorAssociation: 'NONE',
    reactionGroups: [],
    ...overrides
  };
}

export const reviewsResponse = (reviews: object[], options?: Parameters<typeof page>[1]) => ({
  data: { pullRequest: { __typename: 'PullRequest', id: PR.id, reviews: page(reviews, options) } }
});
export const threadsResponse = (threads: object[], options?: Parameters<typeof page>[1]) => ({
  data: { resource: { __typename: 'PullRequest', reviewThreads: page(threads, options) } }
});
export const commentsResponse = (threadId: string, comments: object[]) => ({
  data: { node: { ...thread(threadId), comments: page(comments) } }
});

/** A response to `reviewsContainerQuery` for `PR`, with no reviews or threads. */
export function reviewsContainerResponse(overrides: { pullRequest?: object; viewer?: object } = {}) {
  return {
    data: {
      repository: {
        __typename: 'Repository',
        name: 'github',
        owner: { login: 'atom' },
        pullRequest: {
          __typename: 'PullRequest',
          id: PR.id,
          url: PR.url,
          number: 1234,
          headRefOid: '0000000000000000000000000000000000000000',
          headRefName: 'feature',
          headRepository: {
            name: 'github',
            url: 'https://github.com/atom/github',
            sshUrl: 'git@github.com:atom/github.git',
            owner: { login: 'atom' }
          },
          reviews: page([]),
          reviewThreads: page([]),
          ...overrides.pullRequest
        }
      },
      viewer: { id: 'viewer0', login: 'me', avatarUrl: 'https://avatars.example/me', ...overrides.viewer }
    }
  };
}

/** A small diff of one file, as the REST API returns a pull request's. */
export const PR_DIFF = [
  'diff --git a/file.txt b/file.txt',
  'index 1111111..2222222 100644',
  '--- a/file.txt',
  '+++ b/file.txt',
  '@@ -1,1 +1,2 @@',
  ' one',
  '+two',
  ''
].join('\n');

/** Answers diff requests with `PR_DIFF`. */
export const diffResponse = () => new Response(PR_DIFF, { status: 200, headers: { ETag: '"e0"' } });
