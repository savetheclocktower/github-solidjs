'use strict';

// Fake search results for the issue and PR list specs.
/** A pull request search result whose latest commit has `states` contexts. */
function pullRequestResult({
  number,
  states
}) {
  return {
    number,
    title: `PR ${number}`,
    url: `https://github.com/atom/github/pull/${number}`,
    author: {
      login: 'someone',
      avatarUrl: 'https://avatars.example/u/1'
    },
    createdAt: '2026-01-01T00:00:00Z',
    headRefName: `branch-${number}`,
    repository: {
      id: 'repo0',
      name: 'github',
      owner: {
        login: 'atom'
      }
    },
    commits: {
      nodes: [{
        commit: {
          status: states ? {
            contexts: states.map((state, i) => ({
              id: `ctx${number}-${i}`,
              state
            }))
          } : null,
          checkSuites: {
            pageInfo: {
              hasNextPage: false,
              endCursor: null
            },
            edges: []
          }
        }
      }]
    }
  };
}

exports.pullRequestResult = pullRequestResult;
