'use strict';

var atom$1 = require('atom');
var lib_atom_atomTextEditor = require('../../lib/atom/atom-text-editor.js');
var lib_atom_gutter = require('../../lib/atom/gutter.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../web.js');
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
require('../../lib/atom-environment.js');

describe('Gutter', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  it('adds a custom gutter to an editor supplied by prop', async () => {
    let editor = await atom.workspace.open();
    let {
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_gutter, {
      editor: editor,
      name: "aaa",
      priority: 10
    }));
    let gutter = editor.gutterWithName('aaa');
    spec_helpers.assert.isNotNull(gutter);
    spec_helpers.assert.isTrue(gutter.isVisible());
    spec_helpers.assert.strictEqual(gutter.priority, 10);
    unmount();
    spec_helpers.assert.isNull(editor.gutterWithName('aaa'));
  });
  it('adds a custom gutter to an editor from a context', () => {
    let editor;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      refModel: e => editor = e,
      get children() {
        return solid.createComponent(lib_atom_gutter, {
          name: "bbb",
          priority: 20
        });
      }
    }));
    let gutter = editor.gutterWithName('bbb');
    spec_helpers.assert.isNotNull(gutter);
    spec_helpers.assert.isTrue(gutter.isVisible());
    spec_helpers.assert.strictEqual(gutter.priority, 20);
  });
  it('uses a function to derive number labels', async () => {
    let buffer = new atom$1.TextBuffer({
      text: '000\n111\n222\n333\n444\n555\n666\n777\n888\n999\n'
    });
    let labelFn = ({
      bufferRow,
      screenRow
    }) => `custom ${bufferRow} ${screenRow}`;
    let element;
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      buffer: buffer,
      ref: e => element = e,
      get children() {
        return solid.createComponent(lib_atom_gutter, {
          name: "ccc",
          priority: 30,
          type: "line-number",
          labelFn: labelFn,
          "class": "yyy"
        });
      }
    }));
    // Pulsar only draws an attached, sized editor.
    container.style.height = '300px';
    element.style.height = '300px';
    await spec_helpers.waitForCondition(() => element.querySelectorAll('.yyy .line-number').length === 12, 'the line numbers');
    let lineNumbers = element.querySelectorAll('.yyy .line-number');
    spec_helpers.assert.strictEqual(lineNumbers[1].innerText, 'custom 0 0');
    spec_helpers.assert.strictEqual(lineNumbers[2].innerText, 'custom 1 1');
    spec_helpers.assert.strictEqual(lineNumbers[3].innerText, 'custom 2 2');
  });
});
