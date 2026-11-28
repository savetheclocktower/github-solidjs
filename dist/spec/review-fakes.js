'use strict';

// Fake GitHub data for the review specs.
const PR = {
  id: 'pr0',
  url: 'https://github.com/atom/github/pull/1'
};
function page(nodes, {
  hasNextPage = false,
  endCursor = null
} = {}) {
  return {
    pageInfo: {
      hasNextPage,
      endCursor
    },
    edges: nodes.map((node, i) => ({
      cursor: `c${i}`,
      node
    }))
  };
}
function review(id, submittedAt = '2019-01-01T00:00:00Z', overrides = {}) {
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
function thread(id, overrides = {}) {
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
function comment(id, overrides = {}) {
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
const reviewsResponse = (reviews, options) => ({
  data: {
    pullRequest: {
      __typename: 'PullRequest',
      id: PR.id,
      reviews: page(reviews, options)
    }
  }
});
const threadsResponse = (threads, options) => ({
  data: {
    resource: {
      __typename: 'PullRequest',
      reviewThreads: page(threads, options)
    }
  }
});
const commentsResponse = (threadId, comments) => ({
  data: {
    node: {
      ...thread(threadId),
      comments: page(comments)
    }
  }
});
/** A response to `reviewsContainerQuery` for `PR`, with no reviews or threads. */
function reviewsContainerResponse(overrides = {}) {
  return {
    data: {
      repository: {
        __typename: 'Repository',
        name: 'github',
        owner: {
          login: 'atom'
        },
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
            owner: {
              login: 'atom'
            }
          },
          reviews: page([]),
          reviewThreads: page([]),
          ...overrides.pullRequest
        }
      },
      viewer: {
        id: 'viewer0',
        login: 'me',
        avatarUrl: 'https://avatars.example/me',
        ...overrides.viewer
      }
    }
  };
}
/** A small diff of one file, as the REST API returns a pull request's. */
const PR_DIFF = ['diff --git a/file.txt b/file.txt', 'index 1111111..2222222 100644', '--- a/file.txt', '+++ b/file.txt', '@@ -1,1 +1,2 @@', ' one', '+two', ''].join('\n');
/** Answers diff requests with `PR_DIFF`. */
const diffResponse = () => new Response(PR_DIFF, {
  status: 200,
  headers: {
    ETag: '"e0"'
  }
});

exports.PR = PR;
exports.PR_DIFF = PR_DIFF;
exports.comment = comment;
exports.commentsResponse = commentsResponse;
exports.diffResponse = diffResponse;
exports.page = page;
exports.review = review;
exports.reviewsContainerResponse = reviewsContainerResponse;
exports.reviewsResponse = reviewsResponse;
exports.thread = thread;
exports.threadsResponse = threadsResponse;
