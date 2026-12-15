'use strict';

var atom$1 = require('atom');
var lib_atom_atomTextEditor = require('../../lib/atom/atom-text-editor.js');
var lib_atom_markerLayer = require('../../marker.js');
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

describe('Marker', () => {
  let editor;
  let marker;
  let markerID;
  let setMarker = m => marker = m;
  let setMarkerID = id => markerID = Number(id);
  let bufferMarker = m => m.bufferMarker;
  beforeEach(async () => {
    jasmine.useRealClock();
    marker = undefined;
    markerID = undefined;
    // Lines long enough for every range below.
    editor = await atom.workspace.open();
    editor.setText(Array.from({
      length: 12
    }, (_, i) => `line ${i} has some text`).join('\n'));
  });
  it('adds its marker on mount with default properties', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
      editor: editor,
      get bufferRange() {
        return atom$1.Range.fromObject([[0, 0], [10, 0]]);
      },
      handleID: setMarkerID,
      handleMarker: setMarker
    }));
    let theMarker = editor.getMarker(markerID);
    spec_helpers.assert.strictEqual(theMarker, marker);
    spec_helpers.assert.isTrue(theMarker.getBufferRange().isEqual([[0, 0], [10, 0]]));
    spec_helpers.assert.strictEqual(bufferMarker(theMarker).invalidate, 'overlap');
    spec_helpers.assert.isFalse(theMarker.isReversed());
  });
  it('configures its marker', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
      editor: editor,
      handleID: setMarkerID,
      get bufferRange() {
        return atom$1.Range.fromObject([[1, 2], [4, 5]]);
      },
      reversed: true,
      invalidate: "never",
      exclusive: true
    }));
    let theMarker = editor.getMarker(markerID);
    spec_helpers.assert.isTrue(theMarker.getBufferRange().isEqual([[1, 2], [4, 5]]));
    spec_helpers.assert.isTrue(theMarker.isReversed());
    spec_helpers.assert.strictEqual(bufferMarker(theMarker).invalidate, 'never');
  });
  it('prefers marking a MarkerLayer to a TextEditor', () => {
    let layer = editor.addMarkerLayer();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
      editor: editor,
      layer: layer,
      handleID: setMarkerID,
      get bufferRange() {
        return atom$1.Range.fromObject([[0, 0], [1, 0]]);
      }
    }));
    let theMarker = layer.getMarker(markerID);
    spec_helpers.assert.isDefined(theMarker);
    spec_helpers.assert.strictEqual(theMarker.layer, layer);
  });
  it('destroys its marker on unmount', () => {
    let {
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
      editor: editor,
      handleID: setMarkerID,
      get bufferRange() {
        return atom$1.Range.fromObject([[0, 0], [0, 0]]);
      }
    }));
    spec_helpers.assert.isDefined(editor.getMarker(markerID));
    unmount();
    spec_helpers.assert.isUndefined(editor.getMarker(markerID));
  });
  it('marks an editor from a parent node', () => {
    let theEditor;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      refModel: e => theEditor = e,
      get children() {
        return solid.createComponent(lib_atom_markerLayer.Marker, {
          handleID: setMarkerID,
          get bufferRange() {
            return atom$1.Range.fromObject([[0, 0], [0, 0]]);
          }
        });
      }
    }));
    spec_helpers.assert.isTrue(theEditor.getMarker(markerID).getBufferRange().isEqual([[0, 0], [0, 0]]));
  });
  it('marks a marker layer from a parent node', () => {
    let theEditor;
    let layerID;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_atomTextEditor.default, {
      refModel: e => theEditor = e,
      get children() {
        return solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
          handleID: id => layerID = id,
          get children() {
            return solid.createComponent(lib_atom_markerLayer.Marker, {
              handleID: setMarkerID,
              get bufferRange() {
                return atom$1.Range.fromObject([[0, 0], [0, 0]]);
              }
            });
          }
        });
      }
    }));
    let layer = theEditor.getMarkerLayer(String(layerID));
    spec_helpers.assert.isTrue(layer.getMarker(markerID).getBufferRange().isEqual([[0, 0], [0, 0]]));
  });
  describe('with an externally managed marker', () => {
    it('locates its marker by ID', () => {
      let external = editor.markBufferRange([[0, 0], [0, 5]]);
      spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
        editor: editor,
        get id() {
          return external.id;
        },
        bufferRange: undefined,
        handleMarker: setMarker
      }));
      spec_helpers.assert.strictEqual(marker, external);
    });
    it('locates its marker on a parent MarkerLayer', () => {
      let layer = editor.addMarkerLayer();
      let external = layer.markBufferRange([[0, 0], [0, 5]]);
      spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
        editor: editor,
        layer: layer,
        get id() {
          return external.id;
        },
        bufferRange: undefined,
        handleMarker: setMarker
      }));
      spec_helpers.assert.strictEqual(marker, external);
    });
    it('fails on construction if its ID is invalid', () => {
      spec_helpers.assert.throws(() => spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
        editor: editor,
        id: 67,
        bufferRange: undefined
      })), /Invalid marker ID: 67/);
    });
    it('does not destroy its marker on unmount', () => {
      let external = editor.markBufferRange([[0, 0], [0, 5]]);
      let {
        unmount
      } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_markerLayer.Marker, {
        editor: editor,
        get id() {
          return external.id;
        },
        bufferRange: undefined
      }));
      unmount();
      spec_helpers.assert.isFalse(external.isDestroyed());
    });
  });
});
