'use strict';

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../../lib/atom/atom-text-editor.js');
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

// Port changes: MarkerLayer takes its editor only from an enclosing
// AtomTextEditor (no `editor` prop), so every case renders inside one and
// builds external layers on that editor. The adopted layer is read from
// `handleLayer` instead of the instance's `layerHolder`.
/** Hands the enclosing AtomTextEditor's editor to `children`. */
function InEditor(props) {
  let context = solid.useContext(lib_atom_atomTextEditor.TextEditorContext);
  return web.memo(() => props.children(context.editor));
}
describe('MarkerLayer', () => {
  let layer;
  let layerID;
  let setLayer = l => layer = l;
  let setLayerID = id => layerID = id;
  let internals = l => l.bufferMarkerLayer;
  beforeEach(() => {
    layer = undefined;
    layerID = undefined;
  });
  /** Renders `children(editor)` in an AtomTextEditor; returns the editor. */
  function inEditor(children) {
    let editor;
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      refModel: e => editor = e,
      get children() {
        return solid.createComponent(InEditor, {
          children: children
        });
      }
    }));
    return {
      ...result,
      editor: () => editor
    };
  }
  it('adds its layer on mount', () => {
    let {
      editor
    } = inEditor(() => solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
      maintainHistory: true,
      persistent: true,
      handleID: setLayerID,
      handleLayer: setLayer
    }));
    let theLayer = editor().getMarkerLayer(String(layerID));
    spec_helpers.assert.strictEqual(theLayer, layer);
    spec_helpers.assert.isTrue(internals(theLayer).maintainHistory);
    spec_helpers.assert.isTrue(internals(theLayer).persistent);
  });
  it('removes its layer on unmount', () => {
    let {
      editor,
      unmount
    } = inEditor(() => solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
      handleID: setLayerID,
      handleLayer: setLayer
    }));
    let id = layerID;
    spec_helpers.assert.isDefined(editor().getMarkerLayer(String(id)));
    spec_helpers.assert.isDefined(layer);
    unmount();
    spec_helpers.assert.isUndefined(editor().getMarkerLayer(String(id)));
    spec_helpers.assert.isUndefined(layer);
  });
  it('inherits an editor from a parent node', () => {
    let {
      editor
    } = inEditor(() => solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
      handleID: setLayerID
    }));
    spec_helpers.assert.isDefined(editor().getMarkerLayer(String(layerID)));
  });
  describe('with an externally managed layer', () => {
    it('locates a display marker layer', () => {
      let external;
      inEditor(editor => {
        external = editor.addMarkerLayer();
        return solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
          external: external,
          handleLayer: setLayer
        });
      });
      spec_helpers.assert.strictEqual(layer, external);
    });
    it('locates a marker layer on the buffer', () => {
      let external;
      inEditor(editor => {
        external = editor.getBuffer().addMarkerLayer();
        return solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
          external: external,
          handleLayer: setLayer
        });
      });
      spec_helpers.assert.strictEqual(layer.bufferMarkerLayer, external);
    });
    it('does nothing if the marker layer is not found', () => {
      let external = new atom.TextBuffer().addMarkerLayer();
      inEditor(() => solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
        external: external,
        handleLayer: setLayer
      }));
      spec_helpers.assert.isUndefined(layer);
    });
    it('does nothing if the marker layer is on a different editor', () => {
      inEditor(editor => {
        // A layer elsewhere whose ID matches one on this editor.
        let otherBuffer = new atom.TextBuffer();
        let nextId = editor.getBuffer().nextMarkerLayerId;
        let external = otherBuffer.addMarkerLayer();
        while (parseInt(external.id, 10) < nextId) external = otherBuffer.addMarkerLayer();
        let oops = editor.addMarkerLayer();
        spec_helpers.assert.strictEqual(oops.id, external.id);
        return solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
          external: external,
          handleLayer: setLayer
        });
      });
      spec_helpers.assert.isUndefined(layer);
    });
    it('does not destroy its layer on unmount', () => {
      // Unmount only the MarkerLayer; destroying the editor would take the
      // layer with it.
      let [shown, setShown] = solid.createSignal(true);
      let external;
      inEditor(editor => {
        external = editor.addMarkerLayer();
        return solid.createComponent(solid.Show, {
          get when() {
            return shown();
          },
          get children() {
            return solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
              external: external
            });
          }
        });
      });
      setShown(false);
      spec_helpers.assert.isFalse(external.isDestroyed());
    });
  });
});
