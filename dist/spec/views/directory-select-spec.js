'use strict';

var atom = require('atom');
var index = require('../../index5.js');
var lib_tabGroup = require('../../lib/tab-group.js');
var lib_views_directorySelect = require('../../lib/views/directory-select.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('@electron/remote');
require('../../lib/atom-environment.js');
require('../../lib/views/tabbable.js');
require('../../lib/atom/atom-text-editor.js');
require('../../helpers.js');
require('../../index.js');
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
require('../../lib/atom/commands.js');
require('../../lib/atom/ui/select.js');
require('../../lib/solid-setup.js');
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
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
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
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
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
require('../../index3.js');

// Port changes: read from the rendered editor and button rather than the
// children's props; the button is clicked rather than its `onClick` called.
describe('DirectorySelect', () => {
  function build(overrides = {}) {
    let props = {
      buffer: new atom.TextBuffer(),
      showOpenDialog: () => Promise.resolve({
        canceled: true,
        filePaths: []
      }),
      tabGroup: new lib_tabGroup(),
      ...overrides
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_directorySelect, props));
    let editor = () => result.container.querySelector('atom-text-editor.github-DirectorySelect-destinationPath, .github-DirectorySelect-destinationPath atom-text-editor');
    let button = () => result.container.querySelector('.btn.icon-file-directory');
    return {
      ...result,
      editor,
      button
    };
  }
  it('renders an editor for the destination path', () => {
    let buffer = new atom.TextBuffer();
    let {
      editor
    } = build({
      buffer
    });
    spec_helpers.assert.strictEqual(editor().getModel().getBuffer(), buffer);
  });
  it('disables both controls', () => {
    let {
      editor,
      button
    } = build({
      disabled: true
    });
    spec_helpers.assert.isTrue(editor().getModel().isReadOnly());
    spec_helpers.assert.isTrue(button().disabled);
  });
  describe('clicking the directory button', () => {
    it('populates the destination path buffer on accept', async () => {
      let showOpenDialog = jasmine.createSpy('showOpenDialog').andReturn(Promise.resolve({
        canceled: false,
        filePaths: ['/some/directory/path']
      }));
      let buffer = new atom.TextBuffer({
        text: '/original'
      });
      let {
        button
      } = build({
        showOpenDialog,
        buffer
      });
      index.fireEvent.click(button());
      await spec_helpers.waitForCondition(() => buffer.getText() === '/some/directory/path', 'path chosen');
      spec_helpers.assert.strictEqual(showOpenDialog.mostRecentCall.args[1].defaultPath, '/original');
    });
    it('leaves the destination path buffer unmodified on cancel', async () => {
      let showOpenDialog = jasmine.createSpy('showOpenDialog').andReturn(Promise.resolve({
        canceled: true,
        filePaths: []
      }));
      let buffer = new atom.TextBuffer({
        text: '/original'
      });
      let {
        button
      } = build({
        showOpenDialog,
        buffer
      });
      index.fireEvent.click(button());
      await spec_helpers.waitForCondition(() => showOpenDialog.wasCalled, 'dialog shown');
      await Promise.resolve();
      spec_helpers.assert.strictEqual(buffer.getText(), '/original');
    });
  });
});
