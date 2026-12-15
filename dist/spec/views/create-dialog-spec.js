'use strict';

var lib_hooks_useGithubClient = require('../../use-github-client.js');
var dugite = require('dugite');
var index = require('../../index.js');
var lib_helpers = require('../../helpers.js');
var lib_controllers_dialogsController = require('../../lib/controllers/dialogs-controller.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var lib_views_createDialog = require('../../lib/views/create-dialog.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('atom');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/clone-dialog.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/panel.js');
require('../../lib/views/tabbable.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/ui/select.js');
require('../../lib/views/credential-dialog.js');
require('../../lib/views/init-dialog.js');
require('../../lib/object-format.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/views/open-commit-dialog.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/views/open-issueish-dialog.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/containers/create-dialog-container.js');
require('../../index3.js');
require('../../lib/controllers/create-dialog-controller.js');
require('../../lib/hooks/use-config.js');
require('../../lib/views/create-dialog-view.js');
require('../../lib/views/directory-select.js');
require('../../lib/views/remote-configuration-view.js');
require('../../lib/views/repository-home-selection-view.js');
require('../../lib/graphql/index.js');
require('../../lib/queries/keys.js');
require('../../lib/mutations/create-repository.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index5.js');

// Port changes: GitHub is a fake urql client (the original stubbed a Relay
// environment), and the functions take `{clone, client}` / `{repository,
// client}`. "Passes everything to the CreateDialogContainer" now renders the
// dialog through its container instead of checking React props.
const CREATED_REMOTE = {
  getName: () => 'created-remote'
};
describe('CreateDialog', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  /** A urql client whose createRepository mutation answers with `result`. */
  function fakeClient(result = {
    sshUrl: 'ssh@github.com:user0/repo-name.git',
    url: 'https://github.com/user0/repo-name'
  }) {
    let mutation = jasmine.createSpy('mutation').andCallFake(async () => result === 'error' ? {
      error: new lib_hooks_useGithubClient.CombinedError({
        graphQLErrors: [{
          message: 'oh no'
        }]
      })
    } : {
      data: {
        createRepository: {
          repository: result
        }
      }
    });
    return {
      client: {
        mutation
      },
      mutation
    };
  }
  it('renders the dialog for its request through the container', async () => {
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    let loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
    await loginModel.setToken(lib_models_endpoint.getEndpoint('github.com').getLoginAccount(), 'good-token');
    spyOn(window, 'fetch').andCallFake(async () => new Response(JSON.stringify({
      data: {
        viewer: {
          id: 'user0',
          login: 'me',
          avatarUrl: 'https://avatars.example/me',
          organizations: {
            pageInfo: {
              hasNextPage: false,
              endCursor: null
            },
            edges: []
          }
        }
      }
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    }));
    let request = lib_controllers_dialogsController.DialogRequests.create();
    let cancel = jasmine.createSpy('cancel');
    request.onCancel(cancel);
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_createDialog.default, {
      loginModel: loginModel,
      request: request,
      inProgress: false
    }));
    await spec_helpers.waitForCondition(() => !!document.querySelector('.github-Dialog .github-Create-header'), 'the dialog');
    spec_helpers.assert.include(document.querySelector('.github-Create-header').textContent, 'Create GitHub repository');
    document.querySelector('.github-Dialog-cancelButton').click();
    spec_helpers.assert.isTrue(cancel.wasCalled);
  });
  describe('createRepository', () => {
    it('successfully creates a locally cloned GitHub repository', async () => {
      let {
        client,
        mutation
      } = fakeClient();
      let localPath = lib_helpers.temp.path({
        prefix: 'createrepo-'
      });
      let clone = jasmine.createSpy('clone').andReturn(Promise.resolve());
      await lib_views_createDialog.createRepository({
        ownerID: 'user0',
        name: 'repo-name',
        visibility: 'PUBLIC',
        localPath,
        protocol: 'https',
        sourceRemoteName: 'home'
      }, {
        clone,
        client
      });
      spec_helpers.assert.deepEqual(mutation.mostRecentCall.args[1], {
        input: {
          name: 'repo-name',
          ownerId: 'user0',
          visibility: 'PUBLIC'
        }
      });
      spec_helpers.assert.isTrue((await index.fs.stat(localPath)).isDirectory());
      spec_helpers.assert.deepEqual(clone.mostRecentCall.args, ['https://github.com/user0/repo-name', localPath, 'home']);
    });
    it('clones with ssh when requested', async () => {
      let {
        client
      } = fakeClient();
      let localPath = lib_helpers.temp.path({
        prefix: 'createrepo-'
      });
      let clone = jasmine.createSpy('clone').andReturn(Promise.resolve());
      await lib_views_createDialog.createRepository({
        ownerID: 'user0',
        name: 'repo-name',
        visibility: 'PRIVATE',
        localPath,
        protocol: 'ssh',
        sourceRemoteName: 'origin'
      }, {
        clone,
        client
      });
      spec_helpers.assert.deepEqual(clone.mostRecentCall.args, ['ssh@github.com:user0/repo-name.git', localPath, 'origin']);
    });
    it('fails fast if the local path cannot be created', async () => {
      let {
        client,
        mutation
      } = fakeClient();
      let clone = jasmine.createSpy('clone').andReturn(Promise.resolve());
      await spec_helpers.assert.isRejected(lib_views_createDialog.createRepository({
        ownerID: 'user0',
        name: 'repo-name',
        visibility: 'PUBLIC',
        localPath: __filename,
        protocol: 'https',
        sourceRemoteName: 'origin'
      }, {
        clone,
        client
      }));
      spec_helpers.assert.isFalse(mutation.wasCalled);
      spec_helpers.assert.isFalse(clone.wasCalled);
    });
    it('fails if the mutation fails', async () => {
      let {
        client
      } = fakeClient('error');
      let clone = jasmine.createSpy('clone').andReturn(Promise.resolve());
      await spec_helpers.assert.isRejected(lib_views_createDialog.createRepository({
        ownerID: 'user0',
        name: 'already-exists',
        visibility: 'PRIVATE',
        localPath: lib_helpers.temp.path({
          prefix: 'createrepo-'
        }),
        protocol: 'https',
        sourceRemoteName: 'origin'
      }, {
        clone,
        client
      }));
      spec_helpers.assert.isFalse(clone.wasCalled);
    });
  });
  describe('publishRepository', () => {
    let repository;
    let params = (overrides = {}) => ({
      ownerID: 'user0',
      name: 'repo-name',
      visibility: 'PUBLIC',
      protocol: 'https',
      sourceRemoteName: 'origin',
      ...overrides
    });
    beforeEach(async () => {
      repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('multiple-commits'));
    });
    function stubRemoteAndPush(repo) {
      let addRemote = spyOn(repo, 'addRemote').andReturn(Promise.resolve(CREATED_REMOTE));
      let push = spyOn(repo, 'push').andReturn(Promise.resolve());
      return {
        addRemote,
        push
      };
    }
    it('successfully publishes an existing local repository', async () => {
      let {
        client
      } = fakeClient();
      let {
        addRemote,
        push
      } = stubRemoteAndPush(repository);
      await lib_views_createDialog.publishRepository(params(), {
        repository,
        client,
        token: 'good-token'
      });
      spec_helpers.assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/user0/repo-name']);
      spec_helpers.assert.deepEqual(push.mostRecentCall.args, ['master', {
        remote: CREATED_REMOTE,
        setUpstream: true
      }]);
    });
    it('constructs an ssh remote URL when requested', async () => {
      let {
        client
      } = fakeClient();
      let {
        addRemote,
        push
      } = stubRemoteAndPush(repository);
      await lib_views_createDialog.publishRepository(params({
        protocol: 'ssh',
        sourceRemoteName: 'upstream'
      }), {
        repository,
        client,
        token: 'good-token'
      });
      spec_helpers.assert.deepEqual(addRemote.mostRecentCall.args, ['upstream', 'ssh@github.com:user0/repo-name.git']);
      spec_helpers.assert.deepEqual(push.mostRecentCall.args, ['master', {
        remote: CREATED_REMOTE,
        setUpstream: true
      }]);
    });
    it('uses "master" as the default branch if present, even if not checked out', async () => {
      let {
        client
      } = fakeClient();
      await repository.checkout('other-branch', {
        createNew: true
      });
      let {
        addRemote,
        push
      } = stubRemoteAndPush(repository);
      await lib_views_createDialog.publishRepository(params(), {
        repository,
        client,
        token: 'good-token'
      });
      spec_helpers.assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/user0/repo-name']);
      spec_helpers.assert.deepEqual(push.mostRecentCall.args, ['master', {
        remote: CREATED_REMOTE,
        setUpstream: true
      }]);
    });
    it('uses HEAD as the default branch if master is not present', async () => {
      let {
        client
      } = fakeClient();
      await repository.checkout('non-head-branch', {
        createNew: true
      });
      await repository.checkout('other-branch', {
        createNew: true
      });
      await repository.git.deleteRef('refs/heads/master');
      repository.refresh();
      let {
        addRemote,
        push
      } = stubRemoteAndPush(repository);
      await lib_views_createDialog.publishRepository(params(), {
        repository,
        client,
        token: 'good-token'
      });
      spec_helpers.assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/user0/repo-name']);
      spec_helpers.assert.deepEqual(push.mostRecentCall.args, ['other-branch', {
        remote: CREATED_REMOTE,
        setUpstream: true
      }]);
    });
    it('initializes an empty repository', async () => {
      let {
        client
      } = fakeClient();
      let empty = await spec_helpers.buildRepository(lib_helpers.temp.mkdirSync());
      spec_helpers.assert.isTrue(empty.isEmpty());
      let {
        addRemote,
        push
      } = stubRemoteAndPush(empty);
      await lib_views_createDialog.publishRepository(params(), {
        repository: empty,
        client,
        token: 'good-token'
      });
      spec_helpers.assert.isTrue(empty.isPresent());
      spec_helpers.assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/user0/repo-name']);
      spec_helpers.assert.isFalse(push.wasCalled);
    });
    it('fails if the source repository has no "master" or current branches', async () => {
      let {
        client,
        mutation
      } = fakeClient();
      await repository.checkout('other-branch', {
        createNew: true
      });
      await repository.checkout('HEAD^');
      await repository.git.deleteRef('refs/heads/master');
      repository.refresh();
      await spec_helpers.assert.isRejected(lib_views_createDialog.publishRepository(params(), {
        repository,
        client,
        token: 'good-token'
      }));
      spec_helpers.assert.isFalse(mutation.wasCalled);
    });
    it('fails if the mutation fails', async () => {
      let {
        client
      } = fakeClient('error');
      await spec_helpers.assert.isRejected(lib_views_createDialog.publishRepository(params({
        visibility: 'PRIVATE'
      }), {
        repository,
        client,
        token: 'good-token'
      }));
    });
    // GitHub's GraphQL API can't create SHA-256 repositories, so these go
    // through REST instead.
    describe('when the local repository uses SHA-256', () => {
      let sha256Repository;
      beforeEach(async () => {
        let dir = lib_helpers.temp.mkdirSync('sha256-');
        await dugite.GitProcess.exec(['init', '--object-format=sha256'], dir);
        await dugite.GitProcess.exec(['-c', 'user.name=Someone', '-c', 'user.email=someone@example.com', 'commit', '--allow-empty', '-m', 'first'], dir);
        sha256Repository = await spec_helpers.buildRepository(dir);
      });
      /** A urql client whose owner query says the owner is `owner`. */
      function fakeOwnerClient(owner) {
        let query = jasmine.createSpy('query').andCallFake(async () => ({
          data: {
            node: owner
          }
        }));
        let mutation = jasmine.createSpy('mutation');
        return {
          client: {
            query,
            mutation
          },
          query,
          mutation
        };
      }
      function stubFetch(status, body) {
        return spyOn(window, 'fetch').andCallFake(async () => new Response(JSON.stringify(body), {
          status,
          headers: {
            'Content-Type': 'application/json'
          }
        }));
      }
      const CREATED = {
        ssh_url: 'git@github.com:my-org/repo-name.git',
        html_url: 'https://github.com/my-org/repo-name'
      };
      it("creates the repository under an organization through REST", async () => {
        let {
          client,
          mutation
        } = fakeOwnerClient({
          __typename: 'Organization',
          login: 'my-org'
        });
        let fetchSpy = stubFetch(201, CREATED);
        let {
          addRemote,
          push
        } = stubRemoteAndPush(sha256Repository);
        await lib_views_createDialog.publishRepository(params({
          ownerID: 'org0',
          visibility: 'PRIVATE'
        }), {
          repository: sha256Repository,
          client,
          token: 'good-token'
        });
        spec_helpers.assert.isFalse(mutation.wasCalled);
        let [url, init] = fetchSpy.mostRecentCall.args;
        spec_helpers.assert.strictEqual(url, 'https://api.github.com/orgs/my-org/repos');
        spec_helpers.assert.strictEqual(init.method, 'POST');
        spec_helpers.assert.strictEqual(init.headers.Authorization, 'bearer good-token');
        spec_helpers.assert.deepEqual(JSON.parse(init.body), {
          name: 'repo-name',
          private: true,
          hash_algorithm: 'sha256'
        });
        spec_helpers.assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'https://github.com/my-org/repo-name']);
        spec_helpers.assert.isTrue(push.wasCalled);
      });
      it("creates the repository under the user's account through REST", async () => {
        let {
          client
        } = fakeOwnerClient({
          __typename: 'User'
        });
        let fetchSpy = stubFetch(201, CREATED);
        let {
          addRemote
        } = stubRemoteAndPush(sha256Repository);
        await lib_views_createDialog.publishRepository(params({
          protocol: 'ssh'
        }), {
          repository: sha256Repository,
          client,
          token: 'good-token'
        });
        let [url, init] = fetchSpy.mostRecentCall.args;
        spec_helpers.assert.strictEqual(url, 'https://api.github.com/user/repos');
        spec_helpers.assert.isFalse(JSON.parse(init.body).private);
        spec_helpers.assert.deepEqual(addRemote.mostRecentCall.args, ['origin', 'git@github.com:my-org/repo-name.git']);
      });
      it('fails with GitHub\'s message if the request fails', async () => {
        let {
          client
        } = fakeOwnerClient({
          __typename: 'User'
        });
        stubFetch(422, {
          message: 'Repository creation failed.'
        });
        let {
          addRemote,
          push
        } = stubRemoteAndPush(sha256Repository);
        await spec_helpers.assert.isRejected(lib_views_createDialog.publishRepository(params(), {
          repository: sha256Repository,
          client,
          token: 'good-token'
        }), /\(422\): Repository creation failed\./);
        spec_helpers.assert.isFalse(addRemote.wasCalled);
        spec_helpers.assert.isFalse(push.wasCalled);
      });
    });
  });
});
