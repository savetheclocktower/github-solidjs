'use strict';

var atom = require('atom');
var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_tabGroup = require('../../lib/tab-group.js');
var lib_views_remoteConfigurationView = require('../../lib/views/remote-configuration-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../index2.js');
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
require('../../lib/atom-environment.js');
require('../../lib/atom/ui/select.js');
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

// Added: the radios follow `currentProtocol`, and every control joins the tab
// group.
describe('RemoteConfigurationView', () => {
  function build({
    currentProtocol = 'https',
    sourceRemoteBuffer = new atom.TextBuffer(),
    didChangeProtocol = () => {},
    tabGroup = new lib_tabGroup()
  } = {}) {
    let [protocol, setProtocol] = solid.createSignal(currentProtocol);
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_remoteConfigurationView, {
      get currentProtocol() {
        return protocol();
      },
      didChangeProtocol: didChangeProtocol,
      sourceRemoteBuffer: sourceRemoteBuffer,
      tabGroup: tabGroup
    }));
    let radio = name => result.container.querySelector(`.github-RemoteConfiguration-protocolOption--${name} .input-radio`);
    let editor = () => result.container.querySelector('.github-RemoteConfiguration-sourceRemoteName').getModel();
    return {
      ...result,
      radio,
      editor,
      setProtocol,
      tabGroup
    };
  }
  it('passes models to the appropriate controls', () => {
    let sourceRemoteBuffer = new atom.TextBuffer();
    let {
      radio,
      editor
    } = build({
      currentProtocol: 'ssh',
      sourceRemoteBuffer
    });
    spec_helpers.assert.strictEqual(editor().getBuffer(), sourceRemoteBuffer);
    spec_helpers.assert.isFalse(radio('https').checked);
    spec_helpers.assert.isTrue(radio('ssh').checked);
  });
  it('updates the radios when currentProtocol changes', () => {
    let {
      radio,
      setProtocol
    } = build({
      currentProtocol: 'https'
    });
    setProtocol('ssh');
    spec_helpers.assert.isFalse(radio('https').checked);
    spec_helpers.assert.isTrue(radio('ssh').checked);
  });
  it('calls a callback when the protocol is changed', () => {
    let didChangeProtocol = jasmine.createSpy('didChangeProtocol');
    let {
      radio
    } = build({
      didChangeProtocol
    });
    index.fireEvent.click(radio('ssh'));
    spec_helpers.assert.deepEqual(didChangeProtocol.mostRecentCall.args, ['ssh']);
  });
  it('adds each control to the tab group', () => {
    let {
      container,
      radio,
      tabGroup
    } = build();
    let summary = container.querySelector('summary');
    let editorElement = container.querySelector('.github-RemoteConfiguration-sourceRemoteName');
    for (let el of [summary, radio('https'), radio('ssh'), editorElement]) {
      spec_helpers.assert.isTrue(tabGroup.hasElement(el), `${el.className || el.tagName} is in the tab group`);
    }
  });
});
