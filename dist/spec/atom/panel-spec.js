'use strict';

var web = require('../../web.js');
var atom$1 = require('atom');
var lib_atom_panel = require('../../lib/atom/panel.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../lib/atom-environment.js');
require('../../helpers.js');
require('../../index.js');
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
require('../../index5.js');
require('../../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=panel-content>hello`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div>hello`);
// Port change: the panel's workspace is Pulsar's, so its `addLeftPanel` is
// faked on `atom.workspace`; the panel is read from what that returned.
describe('Panel', () => {
  let emitter;
  let fakePanel;
  let addLeftPanel;
  beforeEach(() => {
    emitter = new atom$1.Emitter();
    fakePanel = {
      destroy: jasmine.createSpy('destroy').andCallFake(() => emitter.emit('destroy')),
      onDidDestroy: cb => emitter.on('destroy', cb),
      show: jasmine.createSpy('show'),
      hide: jasmine.createSpy('hide')
    };
    addLeftPanel = spyOn(atom.workspace, 'addLeftPanel').andReturn(fakePanel);
  });
  afterEach(() => emitter.dispose());
  it('renders its children into a Pulsar panel', () => {
    let {
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_panel, {
      location: "left",
      options: {
        some: 'option'
      },
      get children() {
        return _tmpl$();
      }
    }));
    spec_helpers.assert.strictEqual(addLeftPanel.callCount, 1);
    let options = addLeftPanel.mostRecentCall.args[0];
    spec_helpers.assert.strictEqual(options.some, 'option');
    spec_helpers.assert.strictEqual(options.item.querySelector('.panel-content').textContent, 'hello');
    unmount();
    spec_helpers.assert.strictEqual(fakePanel.destroy.callCount, 1);
  });
  it('calls props.onDidClosePanel when the panel is destroyed unexpectedly', () => {
    let onDidClosePanel = jasmine.createSpy('onDidClosePanel');
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_panel, {
      location: "left",
      onDidClosePanel: onDidClosePanel,
      get children() {
        return _tmpl$2();
      }
    }));
    fakePanel.destroy();
    spec_helpers.assert.strictEqual(onDidClosePanel.callCount, 1);
  });
});
