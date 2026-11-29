'use strict';

var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_models_author = require('../models/author.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_packageConfig = require('../package-config.js');
var lib_hooks_useConfig = require('./use-config.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_hooks_useModelValue = require('./use-model-value.js');
require('../../graphql.web.js');
require('../../package-json.js');
require('../atom-environment.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');

// This is a guess about what a reasonable value is. Can adjust if performance
// is poor.
const MAX_COMMITS = 5000;
const MENTIONABLE_USERS_QUERY = lib_graphql_index.graphql(`
  query GetMentionableUsers(
    $owner: String!
    $name: String!
    $first: Int!
    $after: String
  ) {
    repository(owner: $owner, name: $name) {
      mentionableUsers(first: $first, after: $after) {
        nodes {
          login
          email
          name
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`);
/** How long a repository's mentionable users are reused: one hour. */
const CACHE_MAX_AGE_MS = 3.6e6;
// Mentionable users by repository slug (`owner/name`), shared by every user of
// this hook, so that reopening the Git tab doesn't page through them again.
const cache = new Map();
/** Forgets every cached list of mentionable users (for specs). */
function clearMentionableUsersCache() {
  cache.clear();
}
async function getToken(loginModel, remote) {
  let endpoint = remote.getEndpoint();
  if (!endpoint) return null;
  let token = await loginModel.getToken(endpoint.getLoginAccount());
  // UNAUTHENTICATED, INSUFFICIENT, or an Error: no usable token.
  return typeof token === 'string' ? token : null;
}
/**
 * The users GitHub lets you mention in `remote`'s repository, or `null` if
 * they can't be fetched (no token, or the repository isn't visible).
 */
async function fetchMentionableUsers(loginModel, remote) {
  let slug = remote.getSlug();
  let owner = remote.getOwner();
  let name = remote.getRepo();
  if (!slug || !owner || !name) return null;
  let cached = cache.get(slug);
  if (cached && Date.now() - cached.ts <= CACHE_MAX_AGE_MS) return cached.users;
  let token = await getToken(loginModel, remote);
  if (!token) return null;
  let client = lib_hooks_useGithubClient.createGithubClient(token);
  let users = [];
  let after = null;
  while (true) {
    let data = await lib_hooks_useGithubClient.gqlQuery(client, MENTIONABLE_USERS_QUERY, {
      owner,
      name,
      first: 100,
      after
    });
    let connection = data.repository?.mentionableUsers;
    if (!connection) break;
    for (let node of connection.nodes ?? []) {
      if (!node) continue;
      // GitHub hides some users' emails; commit to their no-reply address.
      let email = node.email || `${node.login}@users.noreply.github.com`;
      users.push(new lib_models_author.default(email, node.name ?? '', node.login));
    }
    if (!connection.pageInfo.hasNextPage) break;
    after = connection.pageInfo.endCursor;
  }
  cache.set(slug, {
    ts: Date.now(),
    users
  });
  return users;
}
/**
 * The people who can be picked as co-authors in this repository, minus the
 * committer, no-reply addresses, and anyone in the `excludedUsers` setting,
 * plus anyone added by hand. Sorted for display.
 *
 * As the original's `UserStore` did, these are the mentionable users of the
 * repository's GitHub remotes when there are any (and a token to ask with),
 * and recent commit authors otherwise. Commit authors also stand in while
 * GitHub's answer loads.
 */
function useMentionableUsers(repository, loginModel = () => undefined) {
  const [repoData] = lib_hooks_useModelValue.useModelResource(repository, r => index.pProps({
    committer: r.getCommitter(),
    authors: r.getAuthors({
      max: MAX_COMMITS
    }),
    remotes: r.getRemotes()
  }));
  // Fetched again when the remotes or the login model (e.g., a new token)
  // change.
  const [loginVersion, setLoginVersion] = solid.createSignal(0);
  lib_hooks_useModelValue.useModelSubscription(loginModel, lm => lm.onDidUpdate(() => setLoginVersion(v => v + 1)));
  const githubRemotes = solid.createMemo(() => Array.from(repoData()?.remotes ?? []).filter(remote => remote.isGithubRepo()), [], {
    equals: (a, b) => a.length === b.length && a.every((remote, i) => remote.getSlug() === b[i].getSlug())
  });
  const [githubUsers] = solid.createResource(() => {
    let lm = loginModel();
    let remotes = githubRemotes();
    if (!lm || remotes.length === 0) return null;
    return {
      lm,
      remotes,
      version: loginVersion()
    };
  }, async ({
    lm,
    remotes
  }) => {
    let results = await Promise.all(remotes.map(remote => fetchMentionableUsers(lm, remote).catch(error => {
      console.error('Unable to fetch mentionable users:', error);
      return null;
    })));
    return results.flatMap(users => users ?? []);
  });
  const excludedSetting = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('excludedUsers'));
  const excludedEmails = solid.createMemo(() => new Set((excludedSetting() || '').split(/\s*,\s*/).filter(each => each.length > 0)));
  // Co-authors typed in by hand. They belong to one repository, so a switch
  // clears them, as the original's `addUsers` did.
  const [addedUsers, setAddedUsers] = solid.createSignal([]);
  solid.createEffect(solid.on(repository, () => setAddedUsers([]), {
    defer: true
  }));
  const users = solid.createMemo(() => {
    const data = repoData();
    if (!data) return [];
    // GitHub's users if it gave any; otherwise (or until it answers) git's.
    let fromGithub = githubRemotes().length > 0 ? githubUsers.latest : undefined;
    let candidates = fromGithub && fromGithub.length > 0 ? fromGithub : data.authors;
    // De-duplicate by email; a hand-added author replaces another.
    const byEmail = new Map();
    for (const author of [...candidates, ...addedUsers()]) {
      const email = author.getEmail();
      if (email) byEmail.set(email, author);
    }
    const excluded = excludedEmails();
    return Array.from(byEmail.values()).filter(author => !author.isEqual(data.committer) && !author.isNoReply() && !excluded.has(author.getEmail() ?? '')).sort(lib_models_author.default.compare);
  });
  const addUser = author => setAddedUsers(previous => [...previous, author]);
  return [users, {
    addUser
  }];
}

exports.clearMentionableUsersCache = clearMentionableUsersCache;
exports.useMentionableUsers = useMentionableUsers;
