'use strict';

var index = require('../../index-TiRHOGwH.js');
var lib_models_author = require('../../lib/models/author.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_models_userStore = require('../../lib/models/user-store.js');
var relayNetworkLayerManager = require('../../relay-network-layer-manager-C6l7tjqR.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('crypto');
require('../../event-kit-C8-2dERA.js');
require('child_process');
require('fs');
require('../../index-Cpnpdtc7.js');
require('../../lib/models/model-observer.js');
require('util');
require('../../moment-CqgAsJ81.js');
require('atom');
require('../../index-Bd1Ept0Z.js');
require('constants');
require('stream');
require('assert');
require('path');
require('../../helpers-DimZuspN.js');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../lib/views/loading-view.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/worker-manager.js');
require('querystring');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../lib/models/discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../utils.js');

// TODO: Revisit when GraphQL stuff is working.
xdescribe('UserStore', () => {
  let login;
  let atomEnv;
  let config;
  let store;
  beforeEach(() => {
    atomEnv = global.buildAtomEnvironment();
    config = atomEnv.config;
    login = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
    spyOn(login, 'getScopes').andReturn(Promise.resolve(lib_models_githubLoginModel.REQUIRED_SCOPES));
  });
  afterEach(() => {
    if (store) {
      store.dispose();
    }
    // @ts-ignore Fix types
    atomEnv.destroy();
  });
  function nextUpdatePromise(during = () => {}) {
    return new Promise(resolve => {
      const sub = store.onDidUpdate(() => {
        sub.dispose();
        resolve();
      });
      during();
    });
  }
  function expectPagedRelayQueries(options, ...pages) {
    const opts = {
      owner: 'me',
      name: 'stuff',
      repositoryFound: true,
      ...options
    };
    let lastCursor = null;
    return pages.map((page, index) => {
      const isLast = index === pages.length - 1;
      const nextCursor = isLast ? null : `page-${index + 1}`;
      const result = relayNetworkLayerManager.expectRelayQuery({
        name: 'GetMentionableUsers',
        variables: {
          owner: opts.owner,
          name: opts.name,
          first: 100,
          after: lastCursor
        }
      }, {
        repository: !opts.repositoryFound ? null : {
          mentionableUsers: {
            nodes: page,
            pageInfo: {
              hasNextPage: !isLast,
              endCursor: nextCursor
            }
          }
        }
      });
      lastCursor = nextCursor;
      return result;
    });
  }
  async function commitAs(repository, ...accounts) {
    const committerName = await repository.getConfig('user.name');
    const committerEmail = await repository.getConfig('user.email');
    for (const account of accounts) {
      await repository.setConfig('user.name', account.getFullName());
      await repository.setConfig('user.email', account.getEmail() ?? '');
      await repository.commit('message', {
        allowEmpty: true
      });
    }
    await repository.setConfig('user.name', committerName ?? '');
    await repository.setConfig('user.email', committerEmail ?? '');
  }
  it('loads store with local git users and committer in a repo with no GitHub remote', async () => {
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    store = new lib_models_userStore.default({
      repository,
      config
    });
    spec_helpers.assert.deepEqual(store.getUsers(), []);
    spec_helpers.assert.strictEqual(store.committer, lib_models_author.NULL_AUTHOR);
    // Store is populated asynchronously
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco')]);
    spec_helpers.assert.deepEqual(store.committer, new lib_models_author.default(spec_helpers.FAKE_USER.email, spec_helpers.FAKE_USER.name));
  });
  it('falls back to local git users and committers if loadMentionableUsers cannot load any user for whatever reason', async () => {
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    store = new lib_models_userStore.default({
      repository,
      config
    });
    spyOn(store, 'loadMentionableUsers').andReturn(undefined);
    await store.loadUsers();
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco')]);
  });
  it('loads store with mentionable users from the GitHub API in a repo with a GitHub remote', async () => {
    await login.setToken('https://api.github.com', '1234');
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    await repository.setConfig('remote.origin.url', 'git@github.com:me/stuff.git');
    await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
    await repository.setConfig('remote.old.url', 'git@sourceforge.com:me/stuff.git');
    await repository.setConfig('remote.old.fetch', '+refs/heads/*:refs/remotes/old/*');
    const [{
      resolve
    }] = expectPagedRelayQueries({}, [{
      login: 'annthurium',
      email: 'annthurium@github.com',
      name: 'Tilde Ann Thurium'
    }, {
      login: 'octocat',
      email: 'mona@lisa.com',
      name: 'Mona Lisa'
    }, {
      login: 'smashwilson',
      email: 'smashwilson@github.com',
      name: 'Ash Wilson'
    }]);
    store = new lib_models_userStore.default({
      repository,
      login,
      config
    });
    await nextUpdatePromise();
    resolve();
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('smashwilson@github.com', 'Ash Wilson', 'smashwilson'), new lib_models_author.default('mona@lisa.com', 'Mona Lisa', 'octocat'), new lib_models_author.default('annthurium@github.com', 'Tilde Ann Thurium', 'annthurium')]);
  });
  it('loads users from multiple pages from the GitHub API', async () => {
    await login.setToken('https://api.github.com', '1234');
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    await repository.setConfig('remote.origin.url', 'git@github.com:me/stuff.git');
    await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
    const [{
      resolve: resolve0
    }, {
      resolve: resolve1
    }] = expectPagedRelayQueries({}, [{
      login: 'annthurium',
      email: 'annthurium@github.com',
      name: 'Tilde Ann Thurium'
    }, {
      login: 'octocat',
      email: 'mona@lisa.com',
      name: 'Mona Lisa'
    }, {
      login: 'smashwilson',
      email: 'smashwilson@github.com',
      name: 'Ash Wilson'
    }], [{
      login: 'zzz',
      email: 'zzz@github.com',
      name: 'Zzzzz'
    }, {
      login: 'aaa',
      email: 'aaa@github.com',
      name: 'Aahhhhh'
    }]);
    store = new lib_models_userStore.default({
      repository,
      login,
      config
    });
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), []);
    resolve0();
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('smashwilson@github.com', 'Ash Wilson', 'smashwilson'), new lib_models_author.default('mona@lisa.com', 'Mona Lisa', 'octocat'), new lib_models_author.default('annthurium@github.com', 'Tilde Ann Thurium', 'annthurium')]);
    resolve1();
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('aaa@github.com', 'Aahhhhh', 'aaa'), new lib_models_author.default('smashwilson@github.com', 'Ash Wilson', 'smashwilson'), new lib_models_author.default('mona@lisa.com', 'Mona Lisa', 'octocat'), new lib_models_author.default('annthurium@github.com', 'Tilde Ann Thurium', 'annthurium'), new lib_models_author.default('zzz@github.com', 'Zzzzz', 'zzz')]);
  });
  it('skips GitHub remotes that no longer exist', async () => {
    await login.setToken('https://api.github.com', '1234');
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    await repository.setConfig('remote.origin.url', 'git@github.com:me/stuff.git');
    await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
    const [{
      resolve,
      promise
    }] = expectPagedRelayQueries({
      repositoryFound: false
    }, []);
    store = new lib_models_userStore.default({
      repository,
      login,
      config
    });
    await nextUpdatePromise();
    resolve();
    // nextUpdatePromise will not fire because the update is empty
    await promise;
    spec_helpers.assert.deepEqual(store.getUsers(), []);
  });
  it('infers no-reply emails for users without a public email address', async () => {
    await login.setToken('https://api.github.com', '1234');
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    await repository.setConfig('remote.origin.url', 'git@github.com:me/stuff.git');
    await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
    const [{
      resolve
    }] = expectPagedRelayQueries({}, [{
      login: 'simurai',
      email: '',
      name: 'simurai'
    }]);
    store = new lib_models_userStore.default({
      repository,
      login,
      config
    });
    await nextUpdatePromise();
    resolve();
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('simurai@users.noreply.github.com', 'simurai', 'simurai')]);
  });
  it('excludes committer and no reply user from `getUsers`', async () => {
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    store = new lib_models_userStore.default({
      repository,
      config
    });
    sinon.spy(store, 'addUsers');
    await spec_helpers.assert.async.lengthOf(store.getUsers(), 1);
    await spec_helpers.assert.async.equal(store.addUsers.callCount, 1);
    // make a commit with FAKE_USER as committer
    await repository.commit('made a new commit', {
      allowEmpty: true
    });
    // verify that FAKE_USER is in commit history
    const lastCommit = await repository.getLastCommit();
    spec_helpers.assert.strictEqual(lastCommit.getAuthorEmail(), spec_helpers.FAKE_USER.email);
    // verify that FAKE_USER is not in users returned from `getUsers`
    const users = store.getUsers();
    spec_helpers.assert.isFalse(users.some(user => user.getEmail() === spec_helpers.FAKE_USER.email));
    // verify that no-reply email address is not in users array
    spec_helpers.assert.isFalse(users.some(user => user.isNoReply()));
  });
  describe('addUsers', () => {
    it('adds specified users and does not overwrite existing users', async () => {
      const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repository = await spec_helpers.buildRepository(workdirPath);
      store = new lib_models_userStore.default({
        repository,
        config
      });
      await nextUpdatePromise();
      spec_helpers.assert.lengthOf(store.getUsers(), 1);
      store.addUsers([new lib_models_author.default('mona@lisa.com', 'Mona Lisa'), new lib_models_author.default('hubot@github.com', 'Hubot Robot')], lib_models_userStore.source.GITLOG);
      spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('hubot@github.com', 'Hubot Robot'), new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'), new lib_models_author.default('mona@lisa.com', 'Mona Lisa')]);
    });
  });
  it('refetches committer when config changes', async () => {
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    store = new lib_models_userStore.default({
      repository,
      config
    });
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.committer, new lib_models_author.default(spec_helpers.FAKE_USER.email, spec_helpers.FAKE_USER.name));
    const newEmail = 'foo@bar.com';
    const newName = 'Foo Bar';
    await repository.setConfig('user.name', newName);
    await nextUpdatePromise(() => repository.setConfig('user.email', newEmail));
    spec_helpers.assert.deepEqual(store.committer, new lib_models_author.default(newEmail, newName));
  });
  it('refetches users when HEAD changes', async () => {
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    await repository.checkout('new-branch', {
      createNew: true
    });
    await repository.commit('commit 1', {
      allowEmpty: true
    });
    await repository.commit('commit 2', {
      allowEmpty: true
    });
    await repository.checkout('master');
    store = new lib_models_userStore.default({
      repository,
      config
    });
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco')]);
    sinon.spy(store, 'addUsers');
    // Head changes due to new commit
    await repository.commit(index.dedent`
      New commit

      Co-authored-by: New Author <new-author@email.com>
    `, {
      allowEmpty: true
    });
    repository.refresh();
    await nextUpdatePromise();
    await spec_helpers.assert.strictEqual(store.addUsers.callCount, 1);
    spec_helpers.assert.isTrue(store.getUsers().some(user => {
      return user.getFullName() === 'New Author' && user.getEmail() === 'new-author@email.com';
    }));
    // Change head due to branch checkout
    await repository.checkout('new-branch');
    repository.refresh();
    await spec_helpers.assert.async.strictEqual(store.addUsers.callCount, 2);
  });
  it('refetches users when a token becomes available', async () => {
    const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    const repository = await spec_helpers.buildRepository(workdirPath);
    const gitAuthors = [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco')];
    const graphqlAuthors = [new lib_models_author.default('smashwilson@github.com', 'Ash Wilson', 'smashwilson'), new lib_models_author.default('mona@lisa.com', 'Mona Lisa', 'octocat'), new lib_models_author.default('annthurium@github.com', 'Tilde Ann Thurium', 'annthurium')];
    const [{
      resolve
    }] = expectPagedRelayQueries({}, [{
      login: 'annthurium',
      email: 'annthurium@github.com',
      name: 'Tilde Ann Thurium'
    }, {
      login: 'octocat',
      email: 'mona@lisa.com',
      name: 'Mona Lisa'
    }, {
      login: 'smashwilson',
      email: 'smashwilson@github.com',
      name: 'Ash Wilson'
    }]);
    resolve();
    store = new lib_models_userStore.default({
      repository,
      login,
      config
    });
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), gitAuthors);
    await repository.setConfig('remote.origin.url', 'git@github.com:me/stuff.git');
    await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
    repository.refresh();
    // Token is not available, so authors are still queried from git
    spec_helpers.assert.deepEqual(store.getUsers(), gitAuthors);
    await login.setToken('https://api.github.com', '1234');
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), graphqlAuthors);
  });
  it('refetches users when the repository changes', async () => {
    const workdirPath0 = await spec_helpers.cloneRepository('multiple-commits');
    const repository0 = await spec_helpers.buildRepository(workdirPath0);
    await commitAs(repository0, {
      name: 'committer0',
      email: 'committer0@github.com'
    });
    const workdirPath1 = await spec_helpers.cloneRepository('multiple-commits');
    const repository1 = await spec_helpers.buildRepository(workdirPath1);
    await commitAs(repository1, {
      name: 'committer1',
      email: 'committer1@github.com'
    });
    store = new lib_models_userStore.default({
      repository: repository0,
      config
    });
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'), new lib_models_author.default('committer0@github.com', 'committer0')]);
    store.setRepository(repository1);
    await nextUpdatePromise();
    spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'), new lib_models_author.default('committer1@github.com', 'committer1')]);
  });
  describe('getToken', () => {
    let repository, workdirPath;
    beforeEach(async () => {
      workdirPath = await spec_helpers.cloneRepository('multiple-commits');
      repository = await spec_helpers.buildRepository(workdirPath);
    });
    it('returns null if loginModel is falsy', async () => {
      store = new lib_models_userStore.default({
        repository,
        login,
        config
      });
      const token = await store.getToken(undefined, 'https://api.github.com');
      spec_helpers.assert.isNull(token);
    });
    it('returns null if token is INSUFFICIENT', async () => {
      const loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
      sinon.stub(loginModel, 'getScopes').returns(Promise.resolve(['repo', 'read:org']));
      await loginModel.setToken('https://api.github.com', '1234');
      store = new lib_models_userStore.default({
        repository,
        loginModel,
        config
      });
      const token = await store.getToken(loginModel, 'https://api.github.com');
      spec_helpers.assert.isNull(token);
    });
    it('returns null if token is UNAUTHENTICATED', async () => {
      const loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
      sinon.stub(loginModel, 'getToken').returns(Promise.resolve(lib_shared_keytarStrategy.UNAUTHENTICATED));
      store = new lib_models_userStore.default({
        repository,
        loginModel,
        config
      });
      const getToken = await store.getToken(loginModel, 'https://api.github.com');
      spec_helpers.assert.isNull(getToken);
    });
    it('returns null if network is offline', async () => {
      const loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
      const e = new Error('eh');
      sinon.stub(loginModel, 'getToken').returns(Promise.resolve(e));
      store = new lib_models_userStore.default({
        repository,
        loginModel,
        config
      });
      const getToken = await store.getToken(loginModel, 'https://api.github.com');
      spec_helpers.assert.isNull(getToken);
    });
    it('return token if token is sufficient and model is truthy', async () => {
      const loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
      sinon.stub(loginModel, 'getScopes').returns(Promise.resolve(['repo', 'read:org', 'user:email']));
      const expectedToken = '1234';
      await loginModel.setToken('https://api.github.com', expectedToken);
      store = new lib_models_userStore.default({
        repository,
        loginModel,
        config
      });
      const actualToken = await store.getToken(loginModel, 'https://api.github.com');
      spec_helpers.assert.strictEqual(expectedToken, actualToken);
    });
  });
  describe('loadMentionableUsers', () => {
    it('returns undefined if token is null', async () => {
      const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repository = await spec_helpers.buildRepository(workdirPath);
      await repository.setConfig('remote.origin.url', 'git@github.com:me/stuff.git');
      store = new lib_models_userStore.default({
        repository,
        login,
        config
      });
      sinon.stub(store, 'getToken').returns(null);
      const remoteSet = await repository.getRemotes();
      const remote = remoteSet.byDotcomRepo.get('me/stuff')[0];
      const users = await store.loadMentionableUsers(remote);
      spec_helpers.assert.notOk(users);
    });
  });
  describe('GraphQL response caching', () => {
    it('caches mentionable users acquired from GraphQL', async () => {
      await login.setToken('https://api.github.com', '1234');
      const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repository = await spec_helpers.buildRepository(workdirPath);
      await repository.setConfig('remote.origin.url', 'git@github.com:me/stuff.git');
      await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
      const [{
        resolve,
        disable
      }] = expectPagedRelayQueries({}, [{
        login: 'annthurium',
        email: 'annthurium@github.com',
        name: 'Tilde Ann Thurium'
      }, {
        login: 'octocat',
        email: 'mona@lisa.com',
        name: 'Mona Lisa'
      }, {
        login: 'smashwilson',
        email: 'smashwilson@github.com',
        name: 'Ash Wilson'
      }]);
      resolve();
      store = new lib_models_userStore.default({
        repository,
        login,
        config
      });
      sinon.spy(store, 'loadUsers');
      sinon.spy(store, 'getToken');
      // The first update is triggered by the committer, the second from GraphQL results arriving.
      await nextUpdatePromise();
      await nextUpdatePromise();
      disable();
      repository.refresh();
      await spec_helpers.assert.async.strictEqual(store.loadUsers.callCount, 2);
      await store.loadUsers.returnValues[1];
      await spec_helpers.assert.async.strictEqual(store.getToken.callCount, 1);
      spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('smashwilson@github.com', 'Ash Wilson', 'smashwilson'), new lib_models_author.default('mona@lisa.com', 'Mona Lisa', 'octocat'), new lib_models_author.default('annthurium@github.com', 'Tilde Ann Thurium', 'annthurium')]);
    });
    it('re-uses cached users per repository', async () => {
      await login.setToken('https://api.github.com', '1234');
      const workdirPath0 = await spec_helpers.cloneRepository('multiple-commits');
      const repository0 = await spec_helpers.buildRepository(workdirPath0);
      await repository0.setConfig('remote.origin.url', 'git@github.com:me/zero.git');
      await repository0.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
      const workdirPath1 = await spec_helpers.cloneRepository('multiple-commits');
      const repository1 = await spec_helpers.buildRepository(workdirPath1);
      await repository1.setConfig('remote.origin.url', 'git@github.com:me/one.git');
      await repository1.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
      const results = id => [{
        login: 'aaa',
        email: `aaa-${id}@a.com`,
        name: 'AAA'
      }, {
        login: 'bbb',
        email: `bbb-${id}@b.com`,
        name: 'BBB'
      }, {
        login: 'ccc',
        email: `ccc-${id}@c.com`,
        name: 'CCC'
      }];
      const [{
        resolve: resolve0,
        disable: disable0
      }] = expectPagedRelayQueries({
        name: 'zero'
      }, results('0'));
      const [{
        resolve: resolve1,
        disable: disable1
      }] = expectPagedRelayQueries({
        name: 'one'
      }, results('1'));
      resolve0();
      resolve1();
      store = new lib_models_userStore.default({
        repository: repository0,
        login,
        config
      });
      await nextUpdatePromise();
      await nextUpdatePromise();
      store.setRepository(repository1);
      await nextUpdatePromise();
      sinon.spy(store, 'loadUsers');
      disable0();
      disable1();
      store.setRepository(repository0);
      await nextUpdatePromise();
      spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('aaa-0@a.com', 'AAA', 'aaa'), new lib_models_author.default('bbb-0@b.com', 'BBB', 'bbb'), new lib_models_author.default('ccc-0@c.com', 'CCC', 'ccc')]);
    });
  });
  describe('excluded users', () => {
    it('do not appear in the list from git', async () => {
      config.set('github.excludedUsers', 'evil@evilcorp.org');
      const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repository = await spec_helpers.buildRepository(workdirPath);
      await commitAs(repository, {
        name: 'evil0',
        email: 'evil@evilcorp.org'
      }, {
        name: 'ok',
        email: 'ok@somewhere.net'
      }, {
        name: 'evil1',
        email: 'evil@evilcorp.org'
      });
      store = new lib_models_userStore.default({
        repository,
        config
      });
      await nextUpdatePromise();
      spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'), new lib_models_author.default('ok@somewhere.net', 'ok')]);
    });
    it('do not appear in the list from GraphQL', async () => {
      config.set('github.excludedUsers', 'evil@evilcorp.org, other@evilcorp.org');
      await login.setToken('https://api.github.com', '1234');
      const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repository = await spec_helpers.buildRepository(workdirPath);
      await repository.setConfig('remote.origin.url', 'git@github.com:me/stuff.git');
      await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
      const [{
        resolve
      }] = expectPagedRelayQueries({}, [{
        login: 'evil0',
        email: 'evil@evilcorp.org',
        name: 'evil0'
      }, {
        login: 'octocat',
        email: 'mona@lisa.com',
        name: 'Mona Lisa'
      }]);
      resolve();
      store = new lib_models_userStore.default({
        repository,
        login,
        config
      });
      await nextUpdatePromise();
      await nextUpdatePromise();
      spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('mona@lisa.com', 'Mona Lisa', 'octocat')]);
    });
    it('are updated when the config option changes', async () => {
      config.set('github.excludedUsers', 'evil0@evilcorp.org');
      const workdirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repository = await spec_helpers.buildRepository(workdirPath);
      await commitAs(repository, {
        name: 'evil0',
        email: 'evil0@evilcorp.org'
      }, {
        name: 'ok',
        email: 'ok@somewhere.net'
      }, {
        name: 'evil1',
        email: 'evil1@evilcorp.org'
      });
      store = new lib_models_userStore.default({
        repository,
        config
      });
      await nextUpdatePromise();
      spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'), new lib_models_author.default('evil1@evilcorp.org', 'evil1'), new lib_models_author.default('ok@somewhere.net', 'ok')]);
      config.set('github.excludedUsers', 'evil0@evilcorp.org, evil1@evilcorp.org');
      spec_helpers.assert.deepEqual(store.getUsers(), [new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'), new lib_models_author.default('ok@somewhere.net', 'ok')]);
    });
  });
});
