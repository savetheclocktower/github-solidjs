'use strict';

var atom$1 = require('atom');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../../lib/atom/atom-text-editor.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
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

// Port changes: refs are callbacks (`refModel` for the TextEditor, `ref` for
// its element) instead of RefHolders, and there's no component instance.
// "Focuses its editor element" focuses the element the `ref` reports.
// Dropped: "returns undefined if the current model is unavailable" (a
// RefHolder API) and "detects DOM node membership" (an instance method).
describe('AtomTextEditor', () => {
  let isTextEditor = value => atom.workspace.isTextEditor(value);
  /** Renders an editor; returns the model and element it reported. */
  function build(props = {}) {
    let model;
    let element;
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, solid.mergeProps({
      refModel: m => model = m,
      ref: e => element = e
    }, props)));
    return {
      ...result,
      model: () => model,
      element: () => element
    };
  }
  it('creates a text editor element', () => {
    let {
      container,
      model
    } = build();
    let children = container.querySelector('.github-AtomTextEditor-container').children;
    spec_helpers.assert.lengthOf(children, 1);
    let child = children[0];
    spec_helpers.assert.isTrue(isTextEditor(child.getModel()));
    spec_helpers.assert.strictEqual(child.getModel(), model());
  });
  it('reports its model through refModel', () => {
    let {
      model
    } = build();
    spec_helpers.assert.isTrue(isTextEditor(model()));
  });
  it('reports its element through ref', () => {
    let {
      model,
      element
    } = build();
    spec_helpers.assert.strictEqual(element(), model().getElement());
    spec_helpers.assert.strictEqual(element().getModel(), model());
  });
  it('works without any refs', () => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {}));
    let child = container.querySelector('atom-text-editor');
    spec_helpers.assert.isTrue(isTextEditor(child.getModel()));
  });
  it('configures the created text editor with props', () => {
    let {
      model
    } = build({
      mini: true,
      readOnly: true,
      placeholderText: 'hooray',
      lineNumberGutterVisible: false,
      autoWidth: true,
      autoHeight: false
    });
    let editor = model();
    spec_helpers.assert.isTrue(editor.isMini());
    spec_helpers.assert.isTrue(editor.isReadOnly());
    spec_helpers.assert.strictEqual(editor.getPlaceholderText(), 'hooray');
    spec_helpers.assert.isFalse(editor.lineNumberGutter.isVisible());
    spec_helpers.assert.isTrue(editor.getAutoWidth());
    spec_helpers.assert.isFalse(editor.getAutoHeight());
  });
  it('accepts a precreated buffer', () => {
    let buffer = new atom$1.TextBuffer();
    buffer.setText('precreated');
    let {
      model
    } = build({
      buffer
    });
    spec_helpers.assert.strictEqual(model().getText(), 'precreated');
    buffer.setText('changed');
    spec_helpers.assert.strictEqual(model().getText(), 'changed');
  });
  it('mounts with all text preselected on request', () => {
    let buffer = new atom$1.TextBuffer();
    buffer.setText('precreated\ntwo lines\n');
    let {
      model
    } = build({
      buffer,
      preselect: true
    });
    spec_helpers.assert.strictEqual(model().getText(), 'precreated\ntwo lines\n');
    spec_helpers.assert.strictEqual(model().getSelectedText(), 'precreated\ntwo lines\n');
  });
  it('updates changed attributes on re-render', () => {
    let [readOnly, setReadOnly] = solid.createSignal(true);
    let model;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      refModel: m => model = m,
      get readOnly() {
        return readOnly();
      }
    }));
    spec_helpers.assert.isTrue(model.isReadOnly());
    setReadOnly(false);
    spec_helpers.assert.isFalse(model.isReadOnly());
  });
  it('destroys its text editor on unmount', () => {
    let {
      model,
      unmount
    } = build({
      readOnly: true
    });
    let destroy = spyOn(model(), 'destroy').andCallThrough();
    unmount();
    spec_helpers.assert.isTrue(destroy.wasCalled);
  });
  describe('event subscriptions', () => {
    let handler;
    let buffer;
    beforeEach(() => {
      handler = jasmine.createSpy('handler');
      buffer = new atom$1.TextBuffer({
        text: 'one\ntwo\nthree\nfour\nfive\n'
      });
    });
    it('defaults to no-op handlers', () => {
      let {
        model
      } = build({
        buffer
      });
      let editor = model();
      editor.setCursorBufferPosition([2, 3]);
      editor.addSelectionForBufferRange([[1, 0], [3, 3]]);
      let [selection] = editor.getSelections();
      selection.setBufferRange([[2, 2], [2, 3]]);
      editor.setSelectedBufferRange([[1, 0], [1, 2]]);
    });
    it('triggers didChangeCursorPosition when the cursor position changes', () => {
      let {
        model
      } = build({
        buffer,
        didChangeCursorPosition: handler
      });
      model().setCursorBufferPosition([2, 3]);
      spec_helpers.assert.isTrue(handler.wasCalled);
      spec_helpers.assert.deepEqual(handler.mostRecentCall.args[0].newBufferPosition.serialize(), [2, 3]);
      handler.reset();
      model().setCursorBufferPosition([2, 3]);
      spec_helpers.assert.isFalse(handler.wasCalled);
    });
    it('triggers didAddSelection when a selection is added', () => {
      let {
        model
      } = build({
        buffer,
        didAddSelection: handler
      });
      model().addSelectionForBufferRange([[1, 0], [3, 3]]);
      spec_helpers.assert.isTrue(handler.wasCalled);
      spec_helpers.assert.deepEqual(handler.mostRecentCall.args[0].getBufferRange().serialize(), [[1, 0], [3, 3]]);
    });
    it("triggers didChangeSelectionRange when an existing selection's range is altered", () => {
      let {
        model
      } = build({
        buffer,
        didChangeSelectionRange: handler
      });
      model().setSelectedBufferRange([[2, 0], [2, 1]]);
      let [selection] = model().getSelections();
      spec_helpers.assert.isTrue(handler.wasCalled);
      handler.reset();
      selection.setBufferRange([[2, 2], [2, 3]]);
      spec_helpers.assert.isTrue(handler.wasCalled);
      let payload = handler.mostRecentCall.args[0];
      spec_helpers.assert.deepEqual(payload.oldBufferRange.serialize(), [[2, 0], [2, 1]]);
      spec_helpers.assert.deepEqual(payload.oldScreenRange.serialize(), [[2, 0], [2, 1]]);
      spec_helpers.assert.deepEqual(payload.newBufferRange.serialize(), [[2, 2], [2, 3]]);
      spec_helpers.assert.deepEqual(payload.newScreenRange.serialize(), [[2, 2], [2, 3]]);
      spec_helpers.assert.strictEqual(payload.selection, selection);
    });
    it('triggers didDestroySelection when an existing selection is destroyed', () => {
      let {
        model
      } = build({
        buffer,
        didDestroySelection: handler
      });
      model().setSelectedBufferRanges([[[2, 0], [2, 1]], [[3, 0], [3, 1]]]);
      let selection1 = model().getSelections()[1];
      spec_helpers.assert.isFalse(handler.wasCalled);
      model().setSelectedBufferRange([[1, 0], [1, 2]]);
      spec_helpers.assert.isTrue(handler.wasCalled);
      spec_helpers.assert.strictEqual(handler.mostRecentCall.args[0], selection1);
    });
  });
  describe('hideEmptiness', () => {
    let EMPTY = 'github-AtomTextEditor-empty';
    it('adds the github-AtomTextEditor-empty class when constructed with an empty TextBuffer', () => {
      let {
        element
      } = build({
        buffer: new atom$1.TextBuffer(),
        hideEmptiness: true
      });
      spec_helpers.assert.isTrue(element().classList.contains(EMPTY));
    });
    it('removes the github-AtomTextEditor-empty class when constructed with a non-empty TextBuffer', () => {
      let {
        element
      } = build({
        buffer: new atom$1.TextBuffer({
          text: 'nonempty\n'
        }),
        hideEmptiness: true
      });
      spec_helpers.assert.isFalse(element().classList.contains(EMPTY));
    });
    it('adds and removes the github-AtomTextEditor-empty class as its TextBuffer becomes empty and non-empty', () => {
      let buffer = new atom$1.TextBuffer({
        text: 'nonempty\n...to start with\n'
      });
      let {
        element
      } = build({
        buffer,
        hideEmptiness: true
      });
      spec_helpers.assert.isFalse(element().classList.contains(EMPTY));
      buffer.setText('');
      spec_helpers.assert.isTrue(element().classList.contains(EMPTY));
      buffer.setText('asdf\n');
      spec_helpers.assert.isFalse(element().classList.contains(EMPTY));
    });
  });
  it('focuses its editor element', () => {
    let {
      element,
      model
    } = build();
    element().focus();
    spec_helpers.assert.isTrue(element().hasFocus());
    spec_helpers.assert.strictEqual(element().getModel(), model());
  });
});
