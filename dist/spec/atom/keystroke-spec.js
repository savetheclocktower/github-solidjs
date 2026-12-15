'use strict';

var solid = require('../../solid.js');
var lib_atom_keystroke = require('../../keystroke.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../web.js');
require('../../_commonjsHelpers.js');
require('../../lib/atom-environment.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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

// Port change: the target is an element prop instead of a RefHolder.
describe('Keystroke', () => {
  let root;
  let child;
  let subs;
  beforeEach(() => {
    root = document.createElement('div');
    root.className = 'github-KeystrokeTest';
    child = document.createElement('div');
    child.className = 'github-KeystrokeTest-child';
    root.appendChild(child);
    subs = [atom.commands.add(root, 'keystroke-test:root', () => {}), atom.commands.add(child, 'keystroke-test:child', () => {}), atom.keymaps.add('keystroke-spec', {
      '.github-KeystrokeTest': {
        'ctrl-x': 'keystroke-test:root'
      },
      '.github-KeystrokeTest-child': {
        'alt-x': 'keystroke-test:root',
        'ctrl-y': 'keystroke-test:child'
      }
    })];
  });
  afterEach(() => subs.forEach(s => s.dispose()));
  let isMac = process.platform === 'darwin';
  let keystroke = container => container.querySelector('span.keystroke');
  it('renders nothing for an unmapped command', () => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_keystroke.Keystroke, {
      command: "keystroke-test:unmapped"
    }));
    spec_helpers.assert.isNull(keystroke(container));
  });
  it('renders nothing for a command that does not apply to the current target', () => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_keystroke.Keystroke, {
      command: "keystroke-test:child",
      target: root
    }));
    spec_helpers.assert.isNull(keystroke(container));
  });
  it('renders a registered keystroke', () => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_keystroke.Keystroke, {
      command: "keystroke-test:root",
      target: root
    }));
    spec_helpers.assert.strictEqual(keystroke(container).textContent, isMac ? '⌃X' : 'Ctrl+X');
  });
  it('uses the target to disambiguate keystroke bindings', () => {
    let [target, setTarget] = solid.createSignal(root);
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_keystroke.Keystroke, {
      command: "keystroke-test:root",
      get target() {
        return target();
      }
    }));
    spec_helpers.assert.strictEqual(keystroke(container).textContent, isMac ? '⌃X' : 'Ctrl+X');
    setTarget(child);
    spec_helpers.assert.strictEqual(keystroke(container).textContent, isMac ? '⌥X' : 'Alt+X');
  });
  it('re-renders if the command prop changes', () => {
    let [command, setCommand] = solid.createSignal('keystroke-test:root');
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_keystroke.Keystroke, {
      get command() {
        return command();
      },
      target: child
    }));
    spec_helpers.assert.strictEqual(keystroke(container).textContent, isMac ? '⌥X' : 'Alt+X');
    setCommand('keystroke-test:child');
    spec_helpers.assert.strictEqual(keystroke(container).textContent, isMac ? '⌃Y' : 'Ctrl+Y');
  });
});
