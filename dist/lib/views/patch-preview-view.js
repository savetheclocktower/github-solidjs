'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');

function PatchPreviewView(props) {
  const [previewPatchBuffer, setPreviewPatchBuffer] = solid.createSignal();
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
    return solid.createComponent(lib_gitPromptServer.MarkerLayer, {
      external: layer,
      get children() {
        return [solid.createComponent(lib_gitPromptServer.Decoration, {
          type: "line",
          "class": className,
          omitEmptyLastRow: false
        }), solid.createComponent(solid.Show, {
          get when() {
            return props.config.get('github.showDiffIconGutter');
          },
          get children() {
            return solid.createComponent(lib_gitPromptServer.Decoration, {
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
      return solid.createComponent(lib_gitPromptServer.AtomTextEditor, {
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
              return props.config.get('github.showDiffIconGutter');
            },
            get children() {
              return solid.createComponent(lib_gitPromptServer.Gutter, {
                name: "diff-icons",
                priority: 1,
                type: "line-number",
                "class": "icons",
                labelFn: lib_gitPromptServer.blankLabel
              });
            }
          }), web.memo(() => renderLayerDecorations('addition', 'github-FilePatchView-line--added')), web.memo(() => renderLayerDecorations('deletion', 'github-FilePatchView-line--deleted'))];
        }
      });
    }
  });
}

module.exports = PatchPreviewView;
