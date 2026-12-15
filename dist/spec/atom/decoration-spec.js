'use strict';

var web = require('../../web.js');
var atom$1 = require('atom');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../../lib/atom/atom-text-editor.js');
var lib_atom_decoration = require('../../lib/atom/decoration.js');
var lib_atom_markerLayer = require('../../marker.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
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
require('../../index2.js');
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
require('../../index5.js');
require('../../index3.js');
require('../../lib/atom-environment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=decoration-subtree>This is a subtree`);
/** Hands the enclosing AtomTextEditor's editor to `children`. */
function InEditor(props) {
  let context = solid.useContext(lib_atom_atomTextEditor.TextEditorContext);
  return web.memo(() => props.children(context.editor));
}
describe('Decoration', () => {
  let editor;
  let marker;
  beforeEach(async () => {
    jasmine.useRealClock();
    editor = await atom.workspace.open();
    editor.setText(Array.from({
      length: 12
    }, (_, i) => `line ${i}`).join('\n'));
    marker = editor.markBufferRange([[2, 0], [6, 0]]);
  });
  it('decorates its marker on render', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
      editor: editor,
      decorable: marker,
      type: "line",
      position: "head",
      "class": "something"
    }));
    spec_helpers.assert.lengthOf(editor.getLineDecorations({
      position: 'head',
      class: 'something'
    }), 1);
  });
  describe('with a subtree', () => {
    let decorateMarker;
    beforeEach(() => {
      decorateMarker = spyOn(editor, 'decorateMarker').andCallThrough();
    });
    it('creates a block decoration', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
        editor: editor,
        decorable: marker,
        type: "block",
        "class": "parent",
        get children() {
          return _tmpl$();
        }
      }));
      let [target, options] = decorateMarker.calls[0].args;
      spec_helpers.assert.strictEqual(target, marker);
      spec_helpers.assert.strictEqual(options.type, 'block');
      let element = options.item;
      spec_helpers.assert.strictEqual(element.className, 'react-atom-decoration parent');
      let child = element.querySelector('.decoration-subtree');
      spec_helpers.assert.strictEqual(child.textContent, 'This is a subtree');
    });
    it('creates an overlay decoration', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
        editor: editor,
        decorable: marker,
        type: "overlay",
        get children() {
          return _tmpl$();
        }
      }));
      let [target, options] = decorateMarker.calls[0].args;
      spec_helpers.assert.strictEqual(target, marker);
      spec_helpers.assert.strictEqual(options.type, 'overlay');
      spec_helpers.assert.strictEqual(options.item.querySelector('.decoration-subtree').textContent, 'This is a subtree');
    });
    it('decorates a gutter after it has been created in the editor', () => {
      let gutterName = 'rubin-starset-memorial-gutter';
      spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
        editor: editor,
        decorable: marker,
        type: "gutter",
        gutterName: gutterName,
        get children() {
          return _tmpl$();
        }
      }));
      spec_helpers.assert.isNull(editor.gutterWithName(gutterName));
      spec_helpers.assert.isFalse(decorateMarker.wasCalled);
      editor.addGutter({
        name: gutterName
      });
      spec_helpers.assert.isTrue(decorateMarker.wasCalled);
      let [target, options] = decorateMarker.calls[0].args;
      spec_helpers.assert.strictEqual(target, marker);
      spec_helpers.assert.strictEqual(options.type, 'gutter');
      spec_helpers.assert.strictEqual(options.gutterName, gutterName);
      spec_helpers.assert.strictEqual(options.item.querySelector('.decoration-subtree').textContent, 'This is a subtree');
    });
    it('does not decorate a non-existent gutter', () => {
      let gutterName = 'rubin-starset-memorial-gutter';
      spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
        editor: editor,
        decorable: marker,
        type: "gutter",
        gutterName: gutterName,
        get children() {
          return _tmpl$();
        }
      }));
      editor.addGutter({
        name: 'another-gutter-name'
      });
      spec_helpers.assert.isFalse(decorateMarker.wasCalled);
      spec_helpers.assert.isNull(editor.gutterWithName(gutterName));
    });
    it('throws an error if `gutterName` prop is not supplied for gutter decorations', () => {
      spec_helpers.assert.throws(() => spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
        editor: editor,
        decorable: marker,
        type: "gutter",
        get children() {
          return _tmpl$();
        }
      })), /You are trying to decorate a gutter but did not supply/);
    });
  });
  describe('when props update', () => {
    it('creates a new decoration on a different Marker', () => {
      let [decorable, setDecorable] = solid.createSignal(marker);
      spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
        editor: editor,
        get decorable() {
          return decorable();
        },
        type: "line",
        "class": "pretty"
      }));
      let [original] = editor.getLineDecorations({
        class: 'pretty'
      });
      spec_helpers.assert.isDefined(original);
      let newMarker = editor.markBufferRange([[1, 0], [3, 0]]);
      setDecorable(newMarker);
      spec_helpers.assert.isTrue(original.isDestroyed());
      let decorations = editor.getLineDecorations({
        class: 'pretty'
      });
      spec_helpers.assert.lengthOf(decorations, 1);
      spec_helpers.assert.strictEqual(decorations[0].getMarker(), newMarker);
    });
    it('destroys and re-creates its decoration', () => {
      let [className, setClassName] = solid.createSignal('pretty');
      spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
        editor: editor,
        decorable: marker,
        type: "line",
        get ["class"]() {
          return className();
        }
      }));
      let [original] = editor.getLineDecorations({
        class: 'pretty'
      });
      setClassName('prettier');
      spec_helpers.assert.isTrue(original.isDestroyed());
      spec_helpers.assert.lengthOf(editor.getLineDecorations({
        class: 'prettier'
      }), 1);
    });
  });
  it('destroys its decoration on unmount', () => {
    let {
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
      editor: editor,
      decorable: marker,
      type: "line",
      "class": "whatever"
    }));
    spec_helpers.assert.lengthOf(editor.getLineDecorations({
      class: 'whatever'
    }), 1);
    unmount();
    spec_helpers.assert.lengthOf(editor.getLineDecorations({
      class: 'whatever'
    }), 0);
  });
  it('decorates a parent Marker on a parent TextEditor', () => {
    let theEditor;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      refModel: e => theEditor = e,
      get children() {
        return solid.createComponent(lib_atom_markerLayer.Marker, {
          get bufferRange() {
            return atom$1.Range.fromObject([[0, 0], [0, 0]]);
          },
          get children() {
            return solid.createComponent(lib_atom_decoration, {
              type: "line",
              "class": "whatever",
              position: "head"
            });
          }
        });
      }
    }));
    spec_helpers.assert.lengthOf(theEditor.getLineDecorations({
      position: 'head',
      class: 'whatever'
    }), 1);
  });
  it('decorates a parent MarkerLayer on a parent TextEditor', () => {
    let theEditor;
    let layerID;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      refModel: e => theEditor = e,
      get children() {
        return solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
          handleID: id => layerID = id,
          get children() {
            return [solid.createComponent(lib_atom_markerLayer.Marker, {
              get bufferRange() {
                return atom$1.Range.fromObject([[0, 0], [0, 0]]);
              }
            }), solid.createComponent(lib_atom_decoration, {
              type: "line",
              "class": "something"
            })];
          }
        });
      }
    }));
    let theLayer = theEditor.getMarkerLayer(String(layerID));
    let manager = theEditor.decorationManager;
    spec_helpers.assert.strictEqual(manager.layerDecorationsByMarkerLayer.get(theLayer).size, 1);
  });
  it('decorates a parent Marker on a prop-provided TextEditor', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
      editor: editor,
      get bufferRange() {
        return atom$1.Range.fromObject([[0, 0], [1, 0]]);
      },
      get children() {
        return solid.createComponent(lib_atom_decoration, {
          editor: editor,
          type: "line",
          "class": "something"
        });
      }
    }));
    spec_helpers.assert.lengthOf(editor.getLineDecorations({
      class: 'something'
    }), 1);
  });
  it('decorates a MarkerLayer on a prop-provided TextEditor', () => {
    let layer = editor.addMarkerLayer();
    layer.markBufferRange([[0, 0], [0, 0]]);
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
      editor: editor,
      decorable: layer,
      type: "line",
      "class": "something"
    }));
    let manager = editor.decorationManager;
    spec_helpers.assert.strictEqual(manager.layerDecorationsByMarkerLayer.get(layer)?.size, 1);
  });
  it('does not attempt to decorate a destroyed Marker', () => {
    marker.destroy();
    let decorateMarker = spyOn(editor, 'decorateMarker').andCallThrough();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
      editor: editor,
      decorable: marker,
      type: "line",
      "class": "pretty"
    }));
    spec_helpers.assert.isFalse(decorateMarker.wasCalled);
  });
  it('does not attempt to decorate a destroyed TextEditor', () => {
    editor.destroy();
    let decorateMarker = spyOn(editor, 'decorateMarker').andCallThrough();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_decoration, {
      editor: editor,
      decorable: marker,
      type: "line",
      "class": "pretty"
    }));
    spec_helpers.assert.isFalse(decorateMarker.wasCalled);
  });
  it('decorates inside an editor given by context', () => {
    // A Decoration under an AtomTextEditor, decorating a marker made on it.
    let made;
    let theEditor;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      refModel: e => theEditor = e,
      get children() {
        return solid.createComponent(InEditor, {
          children: e => {
            made = e.markBufferRange([[0, 0], [0, 0]]);
            return solid.createComponent(lib_atom_decoration, {
              decorable: made,
              type: "line",
              "class": "from-context"
            });
          }
        });
      }
    }));
    spec_helpers.assert.lengthOf(theEditor.getLineDecorations({
      class: 'from-context'
    }), 1);
  });
});
