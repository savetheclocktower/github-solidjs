import pProps from 'p-props';
import {
  createEffect,
  createMemo,
  createResource,
  createSignal,
  on
} from 'solid-js';

import Author, { AbstractAuthor } from '../models/author';
import GitHubLoginModel from '../models/github-login-model';
import { AbstractRemote } from '../models/remote';
import Repository from '../models/repository';

import { graphql, ResultOf } from '../graphql/index';
import { configKey } from '../package-config';

import { useConfig } from './use-config';
import { createGithubClient, gqlQuery } from './use-github-client';
import { useModelResource, useModelSubscription } from './use-model-value';

// This is a guess about what a reasonable value is. Can adjust if performance
// is poor.
const MAX_COMMITS = 5000;

const MENTIONABLE_USERS_QUERY = graphql(`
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
const cache = new Map<string, { ts: number; users: AbstractAuthor[] }>();

/** Forgets every cached list of mentionable users (for specs). */
export function clearMentionableUsersCache() {
  cache.clear();
}

async function getToken(loginModel: GitHubLoginModel, remote: AbstractRemote) {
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
async function fetchMentionableUsers(
  loginModel: GitHubLoginModel,
  remote: AbstractRemote
): Promise<AbstractAuthor[] | null> {
  let slug = remote.getSlug();
  let owner = remote.getOwner();
  let name = remote.getRepo();
  if (!slug || !owner || !name) return null;

  let cached = cache.get(slug);
  if (cached && Date.now() - cached.ts <= CACHE_MAX_AGE_MS) return cached.users;

  let token = await getToken(loginModel, remote);
  if (!token) return null;
  let client = createGithubClient(token);

  let users: AbstractAuthor[] = [];
  let after: string | null = null;
  while (true) {
    let data: ResultOf<typeof MENTIONABLE_USERS_QUERY> = await gqlQuery(
      client,
      MENTIONABLE_USERS_QUERY,
      {
      owner,
      name,
      first: 100,
      after
      }
    );
    let connection = data.repository?.mentionableUsers;
    if (!connection) break;
    for (let node of connection.nodes ?? []) {
      if (!node) continue;
      // GitHub hides some users' emails; commit to their no-reply address.
      let email = node.email || `${node.login}@users.noreply.github.com`;
      users.push(new Author(email, node.name ?? '', node.login));
    }
    if (!connection.pageInfo.hasNextPage) break;
    after = connection.pageInfo.endCursor;
  }

  cache.set(slug, { ts: Date.now(), users });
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
export function useMentionableUsers(
  repository: () => Repository,
  loginModel: () => GitHubLoginModel | undefined = () => undefined
) {
  const [repoData] = useModelResource(repository, (r) =>
    pProps({
      committer: r.getCommitter(),
      authors: r.getAuthors({ max: MAX_COMMITS }),
      remotes: r.getRemotes()
    })
  );

  // Fetched again when the remotes or the login model (e.g., a new token)
  // change.
  const [loginVersion, setLoginVersion] = createSignal(0);
  useModelSubscription(loginModel, (lm) =>
    lm.onDidUpdate(() => setLoginVersion((v) => v + 1))
  );
  const githubRemotes = createMemo(
    () =>
      Array.from(repoData()?.remotes ?? []).filter((remote) =>
        remote.isGithubRepo()
      ),
    [],
    {
      equals: (a, b) =>
        a.length === b.length &&
        a.every((remote, i) => remote.getSlug() === b[i].getSlug())
    }
  );
  const [githubUsers] = createResource(
    () => {
      let lm = loginModel();
      let remotes = githubRemotes();
      if (!lm || remotes.length === 0) return null;
      return { lm, remotes, version: loginVersion() };
    },
    async ({ lm, remotes }) => {
      let results = await Promise.all(
        remotes.map((remote) =>
          fetchMentionableUsers(lm, remote).catch((error) => {
            console.error('Unable to fetch mentionable users:', error);
            return null;
          })
        )
      );
      return results.flatMap((users) => users ?? []);
    }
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

    // GitHub's users if it gave any; otherwise (or until it answers) git's.
    let fromGithub = githubRemotes().length > 0 ? githubUsers.latest : undefined;
    let candidates =
      fromGithub && fromGithub.length > 0 ? fromGithub : data.authors;

    // De-duplicate by email; a hand-added author replaces another.
    const byEmail = new Map<string, AbstractAuthor>();
    for (const author of [...candidates, ...addedUsers()]) {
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
