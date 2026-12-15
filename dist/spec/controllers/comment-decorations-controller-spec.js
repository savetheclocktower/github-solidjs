'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var lib_controllers_commentDecorationsController = require('../../lib/controllers/comment-decorations-controller.js');
var lib_items_reviewsItem = require('../../lib/items/reviews-item.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/gutter.js');
require('../../lib/atom/atom-text-editor.js');
require('../../web.js');
require('../../lib/models/pull-request-checkout.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/controllers/editor-comment-decorations-controller.js');
require('../../lib/atom/decoration.js');
require('../../index2.js');
require('../../marker.js');
require('../../lib/models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../../lib/models/patch/file.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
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
require('../../index3.js');

describe('CommentDecorationsController', () => {
  let workdir;
  beforeEach(async () => {
    jasmine.useRealClock();
    workdir = lib_helpers.temp.mkdirSync('comment-decorations-');
    for (let name of ['file0.txt', 'file1.txt', 'file2.txt', 'another-unrelated-file.txt']) {
      await index.fs.writeFile(path.join(workdir, name), Array.from({
        length: 20
      }, (_, i) => `line ${i}`).join('\n'));
    }
  });
  let origin = new lib_models_remote.default('origin', 'git@github.com:owner/repo.git');
  let upstream = lib_models_branch.default.createRemoteTracking('refs/remotes/origin/featureBranch', 'origin', 'refs/heads/featureBranch');
  let pullRequest = (overrides = {}) => ({
    id: 'pr0',
    url: 'https://github.com/owner/repo/pull/100',
    number: 100,
    headRefOid: '0000',
    headRefName: 'featureBranch',
    headRepository: {
      name: 'repo',
      owner: {
        login: 'owner'
      }
    },
    repository: {
      name: 'repo',
      owner: {
        login: 'owner'
      }
    },
    ...overrides
  });
  let threadOn = (id, file, line, overrides = {}) => ({
    thread: spec_reviewFakes.thread(`t${id}`),
    comments: [spec_reviewFakes.comment(id, {
      path: file,
      position: line,
      line,
      ...overrides
    })]
  });
  let defaultThreads = () => [threadOn('0', 'file0.txt', 2), threadOn('1', 'file1.txt', 15), threadOn('2', 'file2.txt', 7), threadOn('3', 'file2.txt', 10)];
  function build(overrides = {}) {
    return spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_commentDecorationsController, solid.mergeProps({
      get endpoint() {
        return lib_models_endpoint.getEndpoint('github.com');
      },
      owner: "owner",
      repo: "repo",
      get pullRequest() {
        return pullRequest();
      },
      repoData: {
        branches: new lib_models_branchSet([new lib_models_branch.default('featureBranch', upstream, upstream, true)]),
        remotes: new lib_models_remoteSet([origin]),
        currentRemote: origin,
        workingDirectoryPath: workdir
      },
      get commentThreads() {
        return defaultThreads();
      },
      commentTranslations: new Map()
    }, overrides)));
  }
  let open = async name => await atom.workspace.open(path.join(workdir, name));
  let hasGutter = editor => editor.gutterWithName(lib_packageConfig.COMMENT_ICON_GUTTER) !== null;
  describe('renders EditorCommentDecorationsController and Gutter', () => {
    let editor0;
    let editor1;
    let editor2;
    beforeEach(async () => {
      editor0 = await open('file0.txt');
      editor1 = await open('another-unrelated-file.txt');
      editor2 = await open('file1.txt');
      build();
    });
    it('a pair per matching opened editor', () => {
      spec_helpers.assert.isTrue(hasGutter(editor0));
      spec_helpers.assert.isTrue(hasGutter(editor2));
      spec_helpers.assert.isFalse(hasGutter(editor1));
    });
    it('updates its children as editor panes get created', async () => {
      let editor3 = await open('file2.txt');
      await spec_helpers.waitForCondition(() => hasGutter(editor3), 'the new gutter');
    });
    it('updates its children as editor panes get destroyed', async () => {
      atom.workspace.getActivePaneItem().destroy();
      await spec_helpers.waitForCondition(() => atom.workspace.getTextEditors().length === 2, 'the editor closed');
      spec_helpers.assert.isTrue(hasGutter(editor0));
      spec_helpers.assert.isTrue(editor2.isDestroyed());
    });
  });
  describe('returns empty render', () => {
    it('when PR is not checked out', async () => {
      let editor = await open('file0.txt');
      build({
        pullRequest: pullRequest({
          headRefName: 'wrongBranch'
        })
      });
      spec_helpers.assert.isFalse(hasGutter(editor));
    });
    it('when a repository has been deleted', async () => {
      let editor = await open('file0.txt');
      build({
        pullRequest: pullRequest({
          headRepository: null
        })
      });
      spec_helpers.assert.isFalse(hasGutter(editor));
    });
  });
  it('skips comment thread with only minimized comments', async () => {
    let editor0 = await open('file0.txt');
    let editor1 = await open('file1.txt');
    build({
      commentThreads: [{
        thread: spec_reviewFakes.thread('t0'),
        comments: [spec_reviewFakes.comment('0', {
          path: 'file0.txt',
          position: 2,
          isMinimized: true
        }), spec_reviewFakes.comment('2', {
          path: 'file0.txt',
          position: 2,
          isMinimized: true
        })]
      }, threadOn('1', 'file1.txt', 15)]
    });
    spec_helpers.assert.isFalse(hasGutter(editor0));
    spec_helpers.assert.isTrue(hasGutter(editor1));
  });
  describe('opening the reviews tab with a command', () => {
    it('opens the correct tab', () => {
      let workspaceOpen = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}));
      build({
        endpoint: lib_models_endpoint.getEndpoint('github.enterprise.horse'),
        owner: 'me',
        repo: 'pushbot'
      });
      atom.commands.dispatch(atom.views.getView(atom.workspace), lib_packageConfig.commandName('open-reviews-tab'));
      spec_helpers.assert.deepEqual(workspaceOpen.mostRecentCall.args, [lib_items_reviewsItem.buildURI({
        host: 'github.enterprise.horse',
        owner: 'me',
        repo: 'pushbot',
        number: 100,
        workdir
      }), {
        searchAllPanes: true
      }]);
    });
  });
});
