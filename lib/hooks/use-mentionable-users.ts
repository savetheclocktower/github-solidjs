import pProps from 'p-props';
import { createEffect, createMemo, createSignal, on } from 'solid-js';

import Author, { AbstractAuthor } from '../models/author';
import Repository from '../models/repository';

import { configKey } from '../package-config';

import { useConfig } from './use-config';
import { useModelResource } from './use-model-value';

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
export function useMentionableUsers(repository: () => Repository) {
  const [repoData] = useModelResource(repository, (r) =>
    pProps({
      committer: r.getCommitter(),
      authors: r.getAuthors({ max: MAX_COMMITS })
    })
  );

  const excludedSetting = useConfig<string>(configKey('excludedUsers'));
  const excludedEmails = createMemo(
    () =>
      new Set(
        (excludedSetting() || '')
          .split(/\s*,\s*/)
          .filter((each) => each.length > 0)
      )
  );

  // Co-authors typed in by hand. They belong to one repository, so a switch
  // clears them, as the original's `addUsers` did.
  const [addedUsers, setAddedUsers] = createSignal<AbstractAuthor[]>([]);
  createEffect(on(repository, () => setAddedUsers([]), { defer: true }));

  const users = createMemo(() => {
    const data = repoData();
    if (!data) return [];

    // De-duplicate by email; a hand-added author replaces a git log one.
    const byEmail = new Map<string, AbstractAuthor>();
    for (const author of [...data.authors, ...addedUsers()]) {
      const email = author.getEmail();
      if (email) byEmail.set(email, author);
    }

    const excluded = excludedEmails();
    return Array.from(byEmail.values())
      .filter(
        (author) =>
          !author.isEqual(data.committer) &&
          !author.isNoReply() &&
          !excluded.has(author.getEmail() ?? '')
      )
      .sort(Author.compare);
  });

  const addUser = (author: AbstractAuthor) =>
    setAddedUsers((previous) => [...previous, author]);

  return [users, { addUser }] as const;
}
