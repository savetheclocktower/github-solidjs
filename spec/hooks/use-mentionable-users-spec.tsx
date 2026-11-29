import { Accessor, createSignal } from 'solid-js';

import { clearMentionableUsersCache, useMentionableUsers } from '../../lib/hooks/use-mentionable-users';
import Author, { AbstractAuthor } from '../../lib/models/author';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Repository from '../../lib/models/repository';
import { configKey } from '../../lib/package-config';
import { INSUFFICIENT, InMemoryStrategy, UNAUTHENTICATED } from '../../lib/shared/keytar-strategy';

import { fakeGithub } from '../github-fakes';
import { assert, buildRepository, cloneRepository, FAKE_USER, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port of the original's `UserStore` spec: the store became this hook, so the
// cases drive the hook (rendered in a component, for `useConfig`) against a
// real repository and a fake GitHub. Port changes:
//
// - While GitHub's answer is pending, git log authors stand in (the original
//   showed nothing), and every page is fetched before any are shown (the
//   original showed each page as it arrived).
// - The `getToken`/`loadMentionableUsers` unit cases test helpers that are
//   now private; they become "falls back to git" cases for each kind of
//   unusable token, and for a missing login model.
// - "addUsers" is the hook's `addUser` (one co-author typed in by hand).
// - "excludes committer and no reply user" checks the committer only: the
//   fixture has no `noreply@github.com` commits for the no-reply check to see.

type Node = { login: string; email: string; name: string };

const KATRINA = ['kuychaco@github.com', 'Katrina Uychaco', null];

describe('useMentionableUsers', () => {
  let login: GitHubLoginModel;
  let github: ReturnType<typeof fakeGithub>;

  // Commits these cases make take their identities from the repository's
  // config; git would let the environment override that (and the authors list
  // includes committers). Git runs in this process for these cases, because
  // the git worker keeps the environment it started with.
  const IDENTITY_VARS = ['GIT_AUTHOR_NAME', 'GIT_AUTHOR_EMAIL', 'GIT_COMMITTER_NAME', 'GIT_COMMITTER_EMAIL'];
  const SAVED_VARS = [...IDENTITY_VARS, 'ATOM_GITHUB_INLINE_GIT_EXEC'];
  let savedEnv: Record<string, string | undefined>;
  beforeEach(() => {
    savedEnv = Object.fromEntries(SAVED_VARS.map((name) => [name, process.env[name]]));
    for (let name of IDENTITY_VARS) delete process.env[name];
    process.env.ATOM_GITHUB_INLINE_GIT_EXEC = '1';
  });
  afterEach(() => {
    for (let name of SAVED_VARS) {
      if (savedEnv[name] === undefined) delete process.env[name];
      else process.env[name] = savedEnv[name];
    }
  });

  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    clearMentionableUsersCache();
    login = new GitHubLoginModel(InMemoryStrategy);
    github = fakeGithub();
  });

  afterEach(() => {
    atom.config.unset(configKey('excludedUsers'));
  });

  /**
   * Answers `GetMentionableUsers` for `owner/name` with `pages`, in order (or
   * with a null repository, if `repositoryFound` is false).
   */
  function answerPages({ owner = 'me', name = 'stuff', repositoryFound = true } = {}, ...pages: Node[][]) {
    let previous = github.handlers.GetMentionableUsers;
    github.handlers.GetMentionableUsers = (vars: { owner: string; name: string; after: string | null }) => {
      if (vars.owner !== owner || vars.name !== name) return previous?.(vars) ?? { data: { repository: null } };
      if (!repositoryFound) return { data: { repository: null } };
      let index = vars.after === null ? 0 : Number(vars.after.replace('page-', ''));
      let isLast = index === pages.length - 1;
      return {
        data: {
          repository: {
            mentionableUsers: {
              nodes: pages[index],
              pageInfo: { hasNextPage: !isLast, endCursor: isLast ? null : `page-${index + 1}` }
            }
          }
        }
      };
    };
  }

  let requests = () => github.requestsFor('GetMentionableUsers');

  async function buildRepo() {
    return buildRepository(await cloneRepository('multiple-commits'));
  }

  async function addGithubRemote(repository: Repository, slug = 'me/stuff') {
    await repository.setConfig('remote.origin.url', `git@github.com:${slug}.git`);
    await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
  }

  async function commitAs(repository: Repository, ...accounts: { name: string; email: string }[]) {
    let committerName = await repository.getConfig('user.name');
    let committerEmail = await repository.getConfig('user.email');
    for (let { name, email } of accounts) {
      await repository.setConfig('user.name', name);
      await repository.setConfig('user.email', email);
      await repository.commit('message', { allowEmpty: true });
    }
    await repository.setConfig('user.name', committerName!);
    await repository.setConfig('user.email', committerEmail!);
  }

  /** Renders the hook; returns its users (as [email, name, login]) and more. */
  function build(initialRepository: Repository, loginModel: GitHubLoginModel | undefined = login) {
    let users!: Accessor<AbstractAuthor[]>;
    let addUser!: (author: AbstractAuthor) => void;
    let setRepository!: (repository: Repository) => void;
    renderWithPulsar(() => {
      let [repository, setRepo] = createSignal(initialRepository);
      setRepository = setRepo;
      [users, { addUser }] = useMentionableUsers(repository, () => loginModel);
      return null;
    });
    let list = () => users().map((u) => [u.getEmail(), u.getFullName(), u.getLogin()]);
    let waitFor = (expected: unknown[][], description: string) =>
      waitForCondition(() => JSON.stringify(list()) === JSON.stringify(expected), description).catch(() => {
        assert.deepEqual(list(), expected, description);
      });
    return { list, waitFor, addUser: (a: AbstractAuthor) => addUser(a), setRepository: (r: Repository) => setRepository(r) };
  }

  it('lists local git authors in a repo with no GitHub remote', async () => {
    let { waitFor } = build(await buildRepo());
    await waitFor([KATRINA], 'the git authors');
    assert.lengthOf(requests(), 0);
  });

  it('falls back to local git authors if GitHub yields no users', async () => {
    await login.setToken('https://api.github.com', 'good-token');
    let repository = await buildRepo();
    await addGithubRemote(repository);
    answerPages({}, []);

    let { waitFor } = build(repository);
    await waitForCondition(() => requests().length > 0, 'the GitHub query');
    await waitFor([KATRINA], 'the git authors');
  });

  it("lists the GitHub remote's mentionable users in a repo with one", async () => {
    await login.setToken('https://api.github.com', 'good-token');
    let repository = await buildRepo();
    await addGithubRemote(repository);
    await repository.setConfig('remote.old.url', 'git@sourceforge.com:me/stuff.git');
    await repository.setConfig('remote.old.fetch', '+refs/heads/*:refs/remotes/old/*');
    answerPages({}, [
      { login: 'annthurium', email: 'annthurium@github.com', name: 'Tilde Ann Thurium' },
      { login: 'octocat', email: 'mona@lisa.com', name: 'Mona Lisa' },
      { login: 'smashwilson', email: 'smashwilson@github.com', name: 'Ash Wilson' }
    ]);

    let { waitFor } = build(repository);
    await waitFor(
      [
        ['smashwilson@github.com', 'Ash Wilson', 'smashwilson'],
        ['mona@lisa.com', 'Mona Lisa', 'octocat'],
        ['annthurium@github.com', 'Tilde Ann Thurium', 'annthurium']
      ],
      'the mentionable users'
    );
    // Only the GitHub remote was asked about, with the request's variables.
    assert.deepEqual(requests().map((r) => r.variables), [{ owner: 'me', name: 'stuff', first: 100, after: null }]);
  });

  it('loads users from every page of the GitHub API', async () => {
    await login.setToken('https://api.github.com', 'good-token');
    let repository = await buildRepo();
    await addGithubRemote(repository);
    answerPages(
      {},
      [
        { login: 'annthurium', email: 'annthurium@github.com', name: 'Tilde Ann Thurium' },
        { login: 'octocat', email: 'mona@lisa.com', name: 'Mona Lisa' },
        { login: 'smashwilson', email: 'smashwilson@github.com', name: 'Ash Wilson' }
      ],
      [
        { login: 'zzz', email: 'zzz@github.com', name: 'Zzzzz' },
        { login: 'aaa', email: 'aaa@github.com', name: 'Aahhhhh' }
      ]
    );

    let { waitFor } = build(repository);
    await waitFor(
      [
        ['aaa@github.com', 'Aahhhhh', 'aaa'],
        ['smashwilson@github.com', 'Ash Wilson', 'smashwilson'],
        ['mona@lisa.com', 'Mona Lisa', 'octocat'],
        ['annthurium@github.com', 'Tilde Ann Thurium', 'annthurium'],
        ['zzz@github.com', 'Zzzzz', 'zzz']
      ],
      'both pages of users'
    );
    assert.deepEqual(requests().map((r) => r.variables.after), [null, 'page-1']);
  });

  it('skips GitHub remotes whose repository no longer exists', async () => {
    await login.setToken('https://api.github.com', 'good-token');
    let repository = await buildRepo();
    await addGithubRemote(repository);
    answerPages({ repositoryFound: false });

    let { waitFor } = build(repository);
    await waitForCondition(() => requests().length > 0, 'the GitHub query');
    await waitFor([KATRINA], 'the git authors, as a fallback');
  });

  it('infers no-reply emails for users without a public email address', async () => {
    await login.setToken('https://api.github.com', 'good-token');
    let repository = await buildRepo();
    await addGithubRemote(repository);
    answerPages({}, [{ login: 'simurai', email: '', name: 'simurai' }]);

    let { waitFor } = build(repository);
    await waitFor([['simurai@users.noreply.github.com', 'simurai', 'simurai']], 'the inferred address');
  });

  it('leaves out the committer', async () => {
    let repository = await buildRepo();
    let { list, waitFor } = build(repository);
    await waitFor([KATRINA], 'the git authors');

    // A commit as the committer (FAKE_USER) puts them in the history…
    await repository.commit('made a new commit', { allowEmpty: true });
    assert.strictEqual((await repository.getLastCommit()).getAuthorEmail(), FAKE_USER.email);

    // …but not in the list.
    await new Promise((resolve) => setTimeout(resolve, 200));
    assert.isFalse(list().some(([email]) => email === FAKE_USER.email));
    assert.isFalse(list().some(([email]) => email === 'noreply@github.com'));
  });

  describe('addUser', () => {
    it('adds a user by hand without dropping the others', async () => {
      let { waitFor, addUser } = build(await buildRepo());
      await waitFor([KATRINA], 'the git authors');

      addUser(new Author('mona@lisa.com', 'Mona Lisa'));
      addUser(new Author('hubot@github.com', 'Hubot Robot'));

      await waitFor(
        [['hubot@github.com', 'Hubot Robot', null], KATRINA, ['mona@lisa.com', 'Mona Lisa', null]],
        'the added users, sorted in'
      );
    });
  });

  it('reloads when the committer changes', async () => {
    let repository = await buildRepo();
    await commitAs(repository, { name: 'Foo Bar', email: 'foo@bar.com' });
    let { waitFor } = build(repository);
    await waitFor([['foo@bar.com', 'Foo Bar', null], KATRINA], 'the git authors');

    // Once Foo Bar is the committer, they leave the list.
    await repository.setConfig('user.name', 'Foo Bar');
    await repository.setConfig('user.email', 'foo@bar.com');
    await waitFor([KATRINA], 'the list without the new committer');
  });

  it('reloads when HEAD changes', async () => {
    let repository = await buildRepo();
    let { list, waitFor } = build(repository);
    await waitFor([KATRINA], 'the git authors');

    await repository.commit('New commit\n\nCo-authored-by: New Author <new-author@email.com>', { allowEmpty: true });
    repository.refresh();

    await waitForCondition(
      () => list().some(([email, name]) => email === 'new-author@email.com' && name === 'New Author'),
      'the co-author of the new commit'
    );
  });

  it('reloads when a token becomes available', async () => {
    let repository = await buildRepo();
    answerPages({}, [
      { login: 'annthurium', email: 'annthurium@github.com', name: 'Tilde Ann Thurium' },
      { login: 'octocat', email: 'mona@lisa.com', name: 'Mona Lisa' },
      { login: 'smashwilson', email: 'smashwilson@github.com', name: 'Ash Wilson' }
    ]);

    let { waitFor } = build(repository);
    await waitFor([KATRINA], 'the git authors');

    await addGithubRemote(repository);
    repository.refresh();
    // No token yet, so the authors still come from git.
    await new Promise((resolve) => setTimeout(resolve, 200));
    await waitFor([KATRINA], 'still the git authors');
    assert.lengthOf(requests(), 0);

    await login.setToken('https://api.github.com', 'good-token');
    await waitFor(
      [
        ['smashwilson@github.com', 'Ash Wilson', 'smashwilson'],
        ['mona@lisa.com', 'Mona Lisa', 'octocat'],
        ['annthurium@github.com', 'Tilde Ann Thurium', 'annthurium']
      ],
      'the mentionable users'
    );
  });

  it('reloads when the repository changes', async () => {
    let repository0 = await buildRepo();
    await commitAs(repository0, { name: 'committer0', email: 'committer0@github.com' });
    let repository1 = await buildRepo();
    await commitAs(repository1, { name: 'committer1', email: 'committer1@github.com' });

    let { waitFor, setRepository } = build(repository0);
    await waitFor([KATRINA, ['committer0@github.com', 'committer0', null]], 'the first repository');

    setRepository(repository1);
    await waitFor([KATRINA, ['committer1@github.com', 'committer1', null]], 'the second repository');
  });

  describe('without a usable token', () => {
    let repository: Repository;
    beforeEach(async () => {
      repository = await buildRepo();
      await addGithubRemote(repository);
      answerPages({}, [{ login: 'octocat', email: 'mona@lisa.com', name: 'Mona Lisa' }]);
    });

    async function expectGitAuthors(loginModel: GitHubLoginModel | undefined) {
      let { waitFor } = build(repository, loginModel);
      await waitFor([KATRINA], 'the git authors');
      await new Promise((resolve) => setTimeout(resolve, 200));
      await waitFor([KATRINA], 'still the git authors');
      assert.lengthOf(requests(), 0);
    }

    it('uses git authors if there is no login model', async () => {
      await expectGitAuthors(undefined);
    });

    it('uses git authors if the token has insufficient scopes', async () => {
      spyOn(login, 'getToken').andReturn(Promise.resolve(INSUFFICIENT) as never);
      await expectGitAuthors(login);
    });

    it('uses git authors if the user is unauthenticated', async () => {
      spyOn(login, 'getToken').andReturn(Promise.resolve(UNAUTHENTICATED) as never);
      await expectGitAuthors(login);
    });

    it('uses git authors if the network is offline', async () => {
      spyOn(login, 'getToken').andReturn(Promise.resolve(new Error('eh')) as never);
      await expectGitAuthors(login);
    });

    it('uses GitHub when the token is sufficient', async () => {
      await login.setToken('https://api.github.com', 'good-token');
      let { waitFor } = build(repository);
      await waitFor([['mona@lisa.com', 'Mona Lisa', 'octocat']], 'the mentionable users');
      assert.strictEqual(requests()[0].headers.get('Authorization'), 'Bearer good-token');
    });
  });

  describe('caching', () => {
    it('reuses mentionable users fetched from GitHub', async () => {
      await login.setToken('https://api.github.com', 'good-token');
      let repository = await buildRepo();
      await addGithubRemote(repository);
      answerPages({}, [{ login: 'octocat', email: 'mona@lisa.com', name: 'Mona Lisa' }]);

      let first = build(repository);
      await first.waitFor([['mona@lisa.com', 'Mona Lisa', 'octocat']], 'the mentionable users');
      let getToken = spyOn(login, 'getToken').andCallThrough();

      // Another user of the hook (e.g., the Git tab reopened) asks again.
      let second = build(repository);
      await second.waitFor([['mona@lisa.com', 'Mona Lisa', 'octocat']], 'the cached users');
      assert.lengthOf(requests(), 1);
      assert.isFalse(getToken.wasCalled);
    });

    it('caches users per repository', async () => {
      await login.setToken('https://api.github.com', 'good-token');
      let repository0 = await buildRepo();
      await addGithubRemote(repository0, 'me/zero');
      let repository1 = await buildRepo();
      await addGithubRemote(repository1, 'me/one');
      let results = (id: string) => [
        { login: 'aaa', email: `aaa-${id}@a.com`, name: 'AAA' },
        { login: 'bbb', email: `bbb-${id}@b.com`, name: 'BBB' }
      ];
      answerPages({ name: 'zero' }, results('0'));
      answerPages({ name: 'one' }, results('1'));

      let { waitFor, setRepository } = build(repository0);
      await waitFor([['aaa-0@a.com', 'AAA', 'aaa'], ['bbb-0@b.com', 'BBB', 'bbb']], 'the first repository');
      setRepository(repository1);
      await waitFor([['aaa-1@a.com', 'AAA', 'aaa'], ['bbb-1@b.com', 'BBB', 'bbb']], 'the second repository');
      let asked = requests().length;

      setRepository(repository0);
      await waitFor([['aaa-0@a.com', 'AAA', 'aaa'], ['bbb-0@b.com', 'BBB', 'bbb']], 'the first, from the cache');
      assert.strictEqual(requests().length, asked);
    });
  });

  describe('excluded users', () => {
    it('are left out of the list from git', async () => {
      atom.config.set(configKey('excludedUsers'), 'evil@evilcorp.org');
      let repository = await buildRepo();
      await commitAs(
        repository,
        { name: 'evil0', email: 'evil@evilcorp.org' },
        { name: 'ok', email: 'ok@somewhere.net' },
        { name: 'evil1', email: 'evil@evilcorp.org' }
      );

      let { waitFor } = build(repository);
      await waitFor([KATRINA, ['ok@somewhere.net', 'ok', null]], 'the git authors');
    });

    it('are left out of the list from GitHub', async () => {
      atom.config.set(configKey('excludedUsers'), 'evil@evilcorp.org, other@evilcorp.org');
      await login.setToken('https://api.github.com', 'good-token');
      let repository = await buildRepo();
      await addGithubRemote(repository);
      answerPages({}, [
        { login: 'evil0', email: 'evil@evilcorp.org', name: 'evil0' },
        { login: 'octocat', email: 'mona@lisa.com', name: 'Mona Lisa' }
      ]);

      let { waitFor } = build(repository);
      await waitFor([['mona@lisa.com', 'Mona Lisa', 'octocat']], 'the mentionable users');
    });

    it('update when the setting changes', async () => {
      atom.config.set(configKey('excludedUsers'), 'evil0@evilcorp.org');
      let repository = await buildRepo();
      await commitAs(
        repository,
        { name: 'evil0', email: 'evil0@evilcorp.org' },
        { name: 'ok', email: 'ok@somewhere.net' },
        { name: 'evil1', email: 'evil1@evilcorp.org' }
      );

      let { waitFor } = build(repository);
      await waitFor(
        [KATRINA, ['evil1@evilcorp.org', 'evil1', null], ['ok@somewhere.net', 'ok', null]],
        'the git authors'
      );

      atom.config.set(configKey('excludedUsers'), 'evil0@evilcorp.org, evil1@evilcorp.org');
      await waitFor([KATRINA, ['ok@somewhere.net', 'ok', null]], 'the list without evil1');
    });
  });
});
