'use strict';

var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_models_author = require('../models/author.js');
var lib_packageConfig = require('../../package-config.js');
var lib_hooks_useConfig = require('./use-config.js');
var lib_hooks_useModelValue = require('./use-model-value.js');
require('../atom-environment.js');

// This is a guess about what a reasonable value is. Can adjust if performance
// is poor.
const MAX_COMMITS = 5000;
/**
 * The people who can be picked as co-authors in this repository: recent commit
 * authors, plus anyone added by hand, minus the committer, no-reply
 * addresses, and anyone in the `excludedUsers` setting. Sorted for display.
 *
 * TODO: When the GitHub API path is implemented, prefer the repository's
 * mentionable users (via a query keyed on its GitHub remotes) and fall back to
 * git log authors when it yields none, as the original `UserStore` did.
 */
function useMentionableUsers(repository) {
  const [repoData] = lib_hooks_useModelValue.useModelResource(repository, r => index.pProps({
    committer: r.getCommitter(),
    authors: r.getAuthors({
      max: MAX_COMMITS
    })
  }));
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
    // De-duplicate by email; a hand-added author replaces a git log one.
    const byEmail = new Map();
    for (const author of [...data.authors, ...addedUsers()]) {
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

exports.useMentionableUsers = useMentionableUsers;
