import { CombinedError } from '@urql/core';
import { GitProcess } from 'dugite';
import fs from 'fs-extra';
import temp from 'temp';

import { DialogRequests } from '../../lib/controllers/dialogs-controller';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Repository from '../../lib/models/repository';
import { InMemoryStrategy } from '../../lib/shared/keytar-strategy';
import CreateDialog, { createRepository, publishRepository } from '../../lib/views/create-dialog';

import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: GitHub is a fake urql client (the original stubbed a Relay
// environment), and the functions take `{clone, client}` / `{repository,
// client}`. "Passes everything to the CreateDialogContainer" now renders the
// dialog through its container instead of checking React props.

const CREATED_REMOTE = { getName: () => 'created-remote' };

describe('CreateDialog', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  /** A urql client whose createRepository mutation answers with `result`. */
  function fakeClient(result: { sshUrl: string; url: string } | 'error' = {
    sshUrl: 'ssh@github.com:user0/repo-name.git',
    url: 'https://github.com/user0/repo-name'
  }) {
    let mutation = jasmine.createSpy('mutation').andCallFake(async () =>
      result === 'error'
        ? { error: new CombinedError({ graphQLErrors: [{ message: 'oh no' } as never] }) }
        : { data: { createRepository: { repository: result } } }
    );
    return { client: { mutation } as never, mutation };
  }

  it('renders the dialog for its request through the container', async () => {
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    let loginModel = new GitHubLoginModel(InMemoryStrategy);
    await loginModel.setToken(getEndpoint('github.com').getLoginAccount(), 'good-token');
    spyOn(window, 'fetch').andCallFake((async () =>
      new Response(
        JSON.stringify({
          data: {
            viewer: {
              id: 'user0',
              login: 'me',
              avatarUrl: 'https://avatars.example/me',
              organizations: { pageInfo: { hasNextPage: false, endCursor: null }, edges: [] }
            }
          }
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )) as never);
    let request = DialogRequests.create();
    let cancel = jasmine.createSpy('cancel');
    request.onCancel(cancel);

    renderWithPulsar(() => <CreateDialog loginModel={loginModel} request={request as never} inProgress={false} />);

    await waitForCondition(() => !!document.querySelector('.github-Dialog .github-Create-header'), 'the dialog');
    assert.include(document.querySelector('.github-Create-header')!.textContent!, 'Create GitHub repository');
    (document.querySelector('.github-Dialog-cancelButton') as HTMLElement).click();
    assert.isTrue(cancel.wasCalled);
  });

  describe('createRepository', () => {
    it('successfully creates a locally cloned GitHub repository', async () => {
      let { client, mutation } = fakeClient();
      let localPath = temp.path({ prefix: 'createrepo-' });
      let clone = jasmine.createSpy('clone').andReturn(Promise.resolve());

      await createRepository(
        { ownerID: 'user0', name: 'repo-name', visibility: 'PUBLIC', localPath, protocol: 'https', sourceRemoteName: 'home' },
        { clone, client }
      );

      assert.deepEqual(mutation.mostRecentCall.args[1], {
        input: { name: 'repo-name', ownerId: 'user0', visibility: 'PUBLIC' }
      });
      assert.isTrue((await fs.stat(localPath)).isDirectory());
      assert.deepEqual(clone.mostRecentCall.args, ['https://github.com/user0/repo-name', localPath, 'home']);
    });

    it('clones with ssh when requested', async () => {
      let { client } = fakeClient();
      let localPath = temp.path({ prefix: 'createrepo-' });
      let clone = jasmine.createSpy('clone').andReturn(Promise.resolve());

      await createRepository(
        { ownerID: 'user0', name: 'repo-name', visibility: 'PRIVATE', localPath, protocol: 'ssh', sourceRemoteName: 'origin' },
        { clone, client }
      );

      assert.deepEqual(clone.mostRecentCall.args, ['ssh@github.com:user0/repo-name.git', localPath, 'origin']);
    });

    it('fails fast if the local path cannot be created', async () => {
      let { client, mutation } = fakeClient();
      let clone = jasmine.createSpy('clone').andReturn(Promise.resolve());

      await assert.isRejected(
        createRepository(
          { ownerID: 'user0', name: 'repo-name', visibility: 'PUBLIC', localPath: __filename, protocol: 'https', sourceRemoteName: 'origin' },
          { clone, client }
        )
      );

      assert.isFalse(mutation.wasCalled);
      assert.isFalse(clone.wasCalled);
    });

    it('fails if the mutation fails', async () => {
      let { client } = fakeClient('error');
      let clone = jasmine.createSpy('clone').andReturn(Promise.resolve());

      await assert.isRejected(
        createRepository(
          {
            ownerID: 'user0',
            name: 'already-exists',
            visibility: 'PRIVATE',
            localPath: temp.path({ prefix: 'createrepo-' }),
            protocol: 'https',
            sourceRemoteName: 'origin'
          },
          { clone, client }
        )
      );

      assert.isFalse(clone.wasCalled);
    });
  });

  describe('publishRepository', () => {
    let repository: Repository;
    let params = (overrides = {}) => ({
      ownerID: 'user0',
      name: 'repo-name',
      visibility: 'PUBLIC',
      protocol: 'https' as const,
      sourceRemoteName: 'origin',
      ...overrides
    });

    beforeEach(async () => {
      repository = await buildRepository(await cloneRepository('multiple-commits'));
    });

    function stubRemoteAndPush(repo: Repository) {
      let addRemote = spyOn(repo, 'addRemote').andReturn(Promise.resolve(CREATED_REMOTE) as never);
      let push = spyOn(repo, 'push').andReturn(Promise.resolve() as never);
      return { addRemote, push };
    }

    it('successfully publishes an existing local repository', async () => {
      let { client } = fakeClient();
      let { addRemote, push } = stubRemoteAndPush(repository);

      await publishRepository(params() as never, { repository, client, token: 'good-token' });

      assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/user0/repo-name']);
      assert.deepEqual(push.mostRecentCall.args, ['master', { remote: CREATED_REMOTE, setUpstream: true }]);
    });

    it('constructs an ssh remote URL when requested', async () => {
      let { client } = fakeClient();
      let { addRemote, push } = stubRemoteAndPush(repository);

      await publishRepository(params({ protocol: 'ssh', sourceRemoteName: 'upstream' }) as never, { repository, client, token: 'good-token' });

      assert.deepEqual(addRemote.mostRecentCall.args, ['upstream', 'ssh@github.com:user0/repo-name.git']);
      assert.deepEqual(push.mostRecentCall.args, ['master', { remote: CREATED_REMOTE, setUpstream: true }]);
    });

    it('uses "master" as the default branch if present, even if not checked out', async () => {
      let { client } = fakeClient();
      await repository.checkout('other-branch', { createNew: true });
      let { addRemote, push } = stubRemoteAndPush(repository);

      await publishRepository(params() as never, { repository, client, token: 'good-token' });

      assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/user0/repo-name']);
      assert.deepEqual(push.mostRecentCall.args, ['master', { remote: CREATED_REMOTE, setUpstream: true }]);
    });

    it('uses HEAD as the default branch if master is not present', async () => {
      let { client } = fakeClient();
      await repository.checkout('non-head-branch', { createNew: true });
      await repository.checkout('other-branch', { createNew: true });
      await repository.git.deleteRef('refs/heads/master');
      repository.refresh();
      let { addRemote, push } = stubRemoteAndPush(repository);

      await publishRepository(params() as never, { repository, client, token: 'good-token' });

      assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/user0/repo-name']);
      assert.deepEqual(push.mostRecentCall.args, ['other-branch', { remote: CREATED_REMOTE, setUpstream: true }]);
    });

    it('initializes an empty repository', async () => {
      let { client } = fakeClient();
      let empty = await buildRepository(temp.mkdirSync());
      assert.isTrue(empty.isEmpty());
      let { addRemote, push } = stubRemoteAndPush(empty);

      await publishRepository(params() as never, { repository: empty, client, token: 'good-token' });

      assert.isTrue(empty.isPresent());
      assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/user0/repo-name']);
      assert.isFalse(push.wasCalled);
    });

    it('fails if the source repository has no "master" or current branches', async () => {
      let { client, mutation } = fakeClient();
      await repository.checkout('other-branch', { createNew: true });
      await repository.checkout('HEAD^');
      await repository.git.deleteRef('refs/heads/master');
      repository.refresh();

      await assert.isRejected(publishRepository(params() as never, { repository, client, token: 'good-token' }));
      assert.isFalse(mutation.wasCalled);
    });

    it('fails if the mutation fails', async () => {
      let { client } = fakeClient('error');
      await assert.isRejected(publishRepository(params({ visibility: 'PRIVATE' }) as never, { repository, client, token: 'good-token' }));
    });

    // GitHub's GraphQL API can't create SHA-256 repositories, so these go
    // through REST instead.
    describe('when the local repository uses SHA-256', () => {
      let sha256Repository: Repository;

      beforeEach(async () => {
        let dir = temp.mkdirSync('sha256-');
        await GitProcess.exec(['init', '--object-format=sha256'], dir);
        await GitProcess.exec(
          ['-c', 'user.name=Someone', '-c', 'user.email=someone@example.com', 'commit', '--allow-empty', '-m', 'first'],
          dir
        );
        sha256Repository = await buildRepository(dir);
      });

      /** A urql client whose owner query says the owner is `owner`. */
      function fakeOwnerClient(owner: { __typename: 'User' } | { __typename: 'Organization'; login: string }) {
        let query = jasmine.createSpy('query').andCallFake(async () => ({ data: { node: owner } }));
        let mutation = jasmine.createSpy('mutation');
        return { client: { query, mutation } as never, query, mutation };
      }

      function stubFetch(status: number, body: object) {
        return spyOn(window, 'fetch').andCallFake((async () =>
          new Response(JSON.stringify(body), {
            status,
            headers: { 'Content-Type': 'application/json' }
          })) as never);
      }

      const CREATED = {
        ssh_url: 'git@github.com:my-org/repo-name.git',
        html_url: 'https://github.com/my-org/repo-name'
      };

      it("creates the repository under an organization through REST", async () => {
        let { client, mutation } = fakeOwnerClient({ __typename: 'Organization', login: 'my-org' });
        let fetchSpy = stubFetch(201, CREATED);
        let { addRemote, push } = stubRemoteAndPush(sha256Repository);

        await publishRepository(params({ ownerID: 'org0', visibility: 'PRIVATE' }) as never, {
          repository: sha256Repository,
          client,
          token: 'good-token'
        });

        assert.isFalse(mutation.wasCalled);
        let [url, init] = fetchSpy.mostRecentCall.args as [string, RequestInit];
        assert.strictEqual(url, 'https://api.github.com/orgs/my-org/repos');
        assert.strictEqual(init.method, 'POST');
        assert.strictEqual((init.headers as Record<string, string>).Authorization, 'bearer good-token');
        assert.deepEqual(JSON.parse(init.body as string), {
          name: 'repo-name',
          private: true,
          hash_algorithm: 'sha256'
        });
        assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/my-org/repo-name']);
        assert.isTrue(push.wasCalled);
      });

      it("creates the repository under the user's account through REST", async () => {
        let { client } = fakeOwnerClient({ __typename: 'User' });
        let fetchSpy = stubFetch(201, CREATED);
        let { addRemote } = stubRemoteAndPush(sha256Repository);

        await publishRepository(params({ protocol: 'ssh' }) as never, {
          repository: sha256Repository,
          client,
          token: 'good-token'
        });

        let [url, init] = fetchSpy.mostRecentCall.args as [string, RequestInit];
        assert.strictEqual(url, 'https://api.github.com/user/repos');
        assert.isFalse(JSON.parse(init.body as string).private);
        assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'git@github.com:my-org/repo-name.git']);
      });

      it('fails with GitHub\'s message if the request fails', async () => {
        let { client } = fakeOwnerClient({ __typename: 'User' });
        stubFetch(422, { message: 'Repository creation failed.' });
        let { addRemote, push } = stubRemoteAndPush(sha256Repository);

        await assert.isRejected(
          publishRepository(params() as never, { repository: sha256Repository, client, token: 'good-token' }),
          /\(422\): Repository creation failed\./
        );
        assert.isFalse(addRemote.wasCalled);
        assert.isFalse(push.wasCalled);
      });
    });
  });
});
