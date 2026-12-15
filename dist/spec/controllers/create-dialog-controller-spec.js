'use strict';

var index = require('../../index5.js');
var path = require('path');
var index$1 = require('../../index3.js');
var lib_controllers_createDialogController = require('../../lib/controllers/create-dialog-controller.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('atom');
require('../../event-kit.js');
require('../../lib/atom-environment.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/create-dialog-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/panel.js');
require('../../helpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/views/tabbable.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/ui/select.js');
require('../../lib/views/directory-select.js');
require('@electron/remote');
require('../../lib/views/remote-configuration-view.js');
require('../../lib/views/repository-home-selection-view.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/queries/keys.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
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
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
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

// Port changes: the original read and called CreateDialogView's props. These
// drive the controller through the rendered dialog instead: its editors
// (repository name, local path, source remote name), its radio buttons
// (visibility, protocol), and its owner picker. The dialog renders into the
// workspace's modal panel, so query `document`.
describe('CreateDialogController', () => {
  beforeEach(() => {
    atom.config.set('core.projectHome', path.join('/home/me/src'));
    atom.config.set(lib_packageConfig.configKey('sourceRemoteName'), 'origin');
    atom.config.set(lib_packageConfig.configKey('remoteFetchProtocol'), 'https');
  });
  function request(identifier = 'create', params = {}) {
    return {
      identifier,
      getParams: () => params,
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  }
  function build(overrides = {}) {
    let user = overrides.user === undefined ? spec_githubFakes.buildUser([{
      id: 'org-id',
      login: 'the-org'
    }]) : overrides.user;
    let [props, setProps] = index$1.createStore({
      request: request(),
      isLoading: false,
      inProgress: false,
      ...overrides,
      user
    });
    let client = spec_githubFakes.fakeClient(new Map(user ? [[null, user]] : []));
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientContext.Provider, {
      value: {
        client: () => client,
        token: () => 'token'
      },
      get children() {
        return solid.createComponent(lib_controllers_createDialogController, props);
      }
    }));
    return {
      ...result,
      props,
      setProps
    };
  }
  let find = selector => document.querySelector(`.github-Dialog ${selector}`);
  let editorIn = selector => (find(`atom-text-editor${selector}`) ?? find(`${selector} atom-text-editor`)).getModel();
  let repoName = () => editorIn('.github-RepositoryHome');
  let localPath = () => editorIn('.github-DirectorySelect-destinationPath');
  let sourceRemoteName = () => editorIn('.github-RemoteConfiguration-sourceRemoteName');
  let radio = (name, value) => find(`input[name="${name}"][value="${value}"]`);
  let checkedProtocol = () => find('input[name="protocol"]:checked')?.value;
  let acceptButton = () => document.querySelector('.github-Dialog-acceptButton');
  let chooseOwner = async login => {
    find('.github-RepositoryHome .solid-select-control').dispatchEvent(new MouseEvent('click', {
      bubbles: true
    }));
    let option = () => Array.from(document.querySelectorAll('.github-Dialog .solid-select-option')).find(o => o.textContent.includes(login));
    await spec_helpers.waitForCondition(() => !!option(), `the ${login} option`);
    option().click();
  };
  let ownerShown = () => find('.github-RepositoryHome .solid-select-control')?.textContent ?? '';
  it('synchronizes the source remote name from Atom configuration', () => {
    build();
    spec_helpers.assert.strictEqual(sourceRemoteName().getText(), 'origin');
    atom.config.set(lib_packageConfig.configKey('sourceRemoteName'), 'upstream');
    spec_helpers.assert.strictEqual(sourceRemoteName().getText(), 'upstream');
    sourceRemoteName().setText('home');
    spec_helpers.assert.strictEqual(atom.config.get(lib_packageConfig.configKey('sourceRemoteName')), 'home');
    let set = spyOn(atom.config, 'set').andCallThrough();
    sourceRemoteName().setText('home');
    spec_helpers.assert.isFalse(set.wasCalled);
  });
  it('synchronizes the source protocol from Atom configuration', () => {
    build();
    spec_helpers.assert.strictEqual(checkedProtocol(), 'https');
    atom.config.set(lib_packageConfig.configKey('remoteFetchProtocol'), 'ssh');
    spec_helpers.assert.strictEqual(checkedProtocol(), 'ssh');
    index.fireEvent.click(radio('protocol', 'https'));
    spec_helpers.assert.strictEqual(atom.config.get(lib_packageConfig.configKey('remoteFetchProtocol')), 'https');
    let set = spyOn(atom.config, 'set').andCallThrough();
    index.fireEvent.click(radio('protocol', 'https'));
    spec_helpers.assert.isFalse(set.wasCalled);
  });
  it('begins with an empty owner ID while loading', async () => {
    let req = request();
    let {
      setProps
    } = build({
      request: req,
      user: null,
      isLoading: true
    });
    // Nothing to accept with yet...
    spec_helpers.assert.isTrue(acceptButton().disabled);
    // ...and once the user loads, accepting uses their ID (see below).
    setProps({
      user: spec_githubFakes.buildUser([], {
        id: 'user0'
      }),
      isLoading: false
    });
    repoName().setText('r');
    await spec_helpers.waitForCondition(() => !acceptButton().disabled, 'accept enabled');
    index.fireEvent.click(acceptButton());
    spec_helpers.assert.strictEqual(req.accept.mostRecentCall.args[0].ownerID, 'user0');
  });
  it('begins with the owner ID as the viewer ID', async () => {
    build({
      user: spec_githubFakes.buildUser([], {
        id: 'user0',
        login: 'me'
      })
    });
    await spec_helpers.waitForCondition(() => ownerShown().includes('me'), 'the viewer shown as owner');
  });
  describe('initial repository name', () => {
    it('is empty if the initial local path is unspecified', () => {
      build({
        request: request('create')
      });
      spec_helpers.assert.isTrue(repoName().isEmpty());
    });
    it('is the base name of the initial local path', () => {
      build({
        request: request('publish', {
          localDir: path.join('/local/directory')
        })
      });
      spec_helpers.assert.strictEqual(repoName().getText(), 'directory');
    });
  });
  describe('initial local path', () => {
    it('is the project home directory if unspecified', () => {
      build({
        request: request('create')
      });
      spec_helpers.assert.strictEqual(localPath().getText(), path.join('/home/me/src'));
    });
    it('is the provided path from the dialog request', () => {
      build({
        request: request('publish', {
          localDir: path.join('/local/directory')
        })
      });
      spec_helpers.assert.strictEqual(localPath().getText(), path.join('/local/directory'));
    });
  });
  describe('repository name and local path name feedback', () => {
    it('matches the repository name to the local path basename when the local path is modified and the repository name is not', () => {
      build();
      spec_helpers.assert.isTrue(repoName().isEmpty());
      localPath().setText(path.join('/local/directory'));
      spec_helpers.assert.strictEqual(repoName().getText(), 'directory');
    });
    it('leaves the repository name unchanged if it has been modified', () => {
      build();
      repoName().setText('repo-name');
      localPath().setText(path.join('/local/directory'));
      spec_helpers.assert.strictEqual(repoName().getText(), 'repo-name');
    });
    it('matches the local path basename to the repository name when the repository name is modified and the local path is not', () => {
      build();
      spec_helpers.assert.strictEqual(localPath().getText(), path.join('/home/me/src'));
      repoName().setText('the-repo');
      spec_helpers.assert.strictEqual(localPath().getText(), path.join('/home/me/src/the-repo'));
      repoName().setText('different-name');
      spec_helpers.assert.strictEqual(localPath().getText(), path.join('/home/me/src/different-name'));
    });
    it('leaves the local path unchanged if it has been modified', () => {
      build();
      localPath().setText(path.join('/some/local/directory'));
      repoName().setText('the-repo');
      spec_helpers.assert.strictEqual(localPath().getText(), path.join('/some/local/directory'));
    });
  });
  describe('accept enablement', () => {
    it('enables the accept button when all data is present and non-empty', () => {
      build();
      repoName().setText('the-repo');
      localPath().setText(path.join('/local/path'));
      spec_helpers.assert.isFalse(acceptButton().disabled);
    });
    it('disables the accept button if the repo name is empty', () => {
      build();
      repoName().setText('zzz');
      repoName().setText('');
      localPath().setText(path.join('/local/path'));
      spec_helpers.assert.isTrue(acceptButton().disabled);
    });
    it('disables the accept button if the local path is empty', () => {
      build();
      repoName().setText('the-repo');
      localPath().setText('');
      spec_helpers.assert.isTrue(acceptButton().disabled);
    });
    it('disables the accept button if the source remote name is empty', () => {
      build();
      repoName().setText('the-repo');
      sourceRemoteName().setText('');
      spec_helpers.assert.isTrue(acceptButton().disabled);
    });
    it('disables the accept button if user data has not loaded yet', () => {
      build({
        user: null
      });
      spec_helpers.assert.isTrue(acceptButton().disabled);
    });
    it('enables the accept button when user data loads', () => {
      let {
        setProps
      } = build({
        user: null
      });
      repoName().setText('the-repo');
      localPath().setText(path.join('/local/path'));
      spec_helpers.assert.isTrue(acceptButton().disabled);
      setProps({
        user: spec_githubFakes.buildUser([])
      });
      spec_helpers.assert.isFalse(acceptButton().disabled);
      setProps({
        isLoading: false
      });
      spec_helpers.assert.isFalse(acceptButton().disabled);
    });
  });
  describe('acceptance', () => {
    it('does nothing if insufficient data is available', () => {
      let req = request();
      build({
        request: req
      });
      repoName().setText('');
      atom.commands.dispatch(document.querySelector('.github-Dialog'), 'core:confirm');
      spec_helpers.assert.isFalse(req.accept.wasCalled);
    });
    it('uses the user ID if the selected owner ID was never changed', () => {
      let req = request();
      let {
        setProps
      } = build({
        request: req,
        user: null,
        isLoading: true
      });
      setProps({
        user: spec_githubFakes.buildUser([], {
          id: 'my-id'
        }),
        isLoading: false
      });
      repoName().setText('repo-name');
      index.fireEvent.click(radio('visibility', 'PRIVATE'));
      localPath().setText(path.join('/local/path'));
      index.fireEvent.click(radio('protocol', 'ssh'));
      sourceRemoteName().setText('upstream');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args[0], {
        ownerID: 'my-id',
        name: 'repo-name',
        visibility: 'PRIVATE',
        localPath: path.join('/local/path'),
        protocol: 'ssh',
        sourceRemoteName: 'upstream'
      });
    });
    it('resolves onAccept with the populated data', async () => {
      let req = request();
      build({
        request: req
      });
      await chooseOwner('the-org');
      repoName().setText('repo-name');
      index.fireEvent.click(radio('visibility', 'PRIVATE'));
      localPath().setText(path.join('/local/path'));
      index.fireEvent.click(radio('protocol', 'ssh'));
      sourceRemoteName().setText('upstream');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args[0], {
        ownerID: 'org-id',
        name: 'repo-name',
        visibility: 'PRIVATE',
        localPath: path.join('/local/path'),
        protocol: 'ssh',
        sourceRemoteName: 'upstream'
      });
    });
  });
});
