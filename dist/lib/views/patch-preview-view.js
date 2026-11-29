'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../atom/atom-text-editor.js');
var lib_atom_decoration = require('../atom/decoration.js');
var lib_atom_gutter = require('../atom/gutter.js');
var lib_atom_markerLayer = require('../../marker.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');
var lib_packageConfig = require('../package-config.js');
require('atom');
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
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../models/author.js');
require('../../index2.js');
require('../atom-environment.js');
require('../hooks/use-model-value.js');

function PatchPreviewView(props) {
  const [previewPatchBuffer, setPreviewPatchBuffer] = solid.createSignal();
  const showDiffIconGutter = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('showDiffIconGutter'));
  solid.createEffect(solid.on([() => props.multiFilePatch, () => props.fileName, () => props.diffRow, () => props.maxRowCount], ([nextPatch, nextFileName, nextDiffRow, nextMaxRowCount]) => {
    let nextPreviewPatchBuffer = nextPatch.getPreviewPatchBuffer(nextFileName, nextDiffRow, nextMaxRowCount);
    let winningPreviewPatchBuffer = null;
    let currentPreviewPatchBuffer = previewPatchBuffer();
    if (currentPreviewPatchBuffer != null) {
      currentPreviewPatchBuffer.adopt(nextPreviewPatchBuffer);
      winningPreviewPatchBuffer = currentPreviewPatchBuffer;
    } else {
      winningPreviewPatchBuffer = nextPreviewPatchBuffer;
    }
    // TODO: Does this trigger a state change when the current patch buffer
    // adopts the new one?
    setPreviewPatchBuffer(winningPreviewPatchBuffer);
  }));
  const renderLayerDecorations = (layerName, className) => {
    let patchBuffer = previewPatchBuffer();
    if (!patchBuffer) return;
    const layer = patchBuffer.getLayer(layerName);
    if (layer.getMarkerCount() === 0) {
      return null;
    }
    return solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
      external: layer,
      get children() {
        return [solid.createComponent(lib_atom_decoration, {
          type: "line",
          "class": className,
          omitEmptyLastRow: false
        }), solid.createComponent(solid.Show, {
          get when() {
            return showDiffIconGutter();
          },
          get children() {
            return solid.createComponent(lib_atom_decoration, {
              type: "line-number",
              gutterName: "diff-icons",
              "class": className,
              omitEmptyLastRow: false
            });
          }
        })];
      }
    });
  };
  return solid.createComponent(solid.Show, {
    get when() {
      return previewPatchBuffer();
    },
    get children() {
      return solid.createComponent(lib_atom_atomTextEditor.default, {
        get buffer() {
          return previewPatchBuffer().getBuffer();
        },
        autoHeight: true,
        autoWidth: false,
        lineNumberGutterVisible: false,
        readOnly: true,
        softWrapped: false,
        get children() {
          return [solid.createComponent(solid.Show, {
            get when() {
              return showDiffIconGutter();
            },
            get children() {
              return solid.createComponent(lib_atom_gutter, {
                name: "diff-icons",
                priority: 1,
                type: "line-number",
                "class": "icons",
                labelFn: lib_helpers.blankLabel
              });
            }
          }), web.memo(() => renderLayerDecorations('addition', 'github-FilePatchView-line--added')), web.memo(() => renderLayerDecorations('deletion', 'github-FilePatchView-line--deleted'))];
        }
      });
    }
  });
}

module.exports = PatchPreviewView;
