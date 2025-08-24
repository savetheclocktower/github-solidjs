'use strict';

var solid = require('../../solid.js');
var lib_atom_paneItem = require('../atom/pane-item.js');
var lib_containers_commitPreviewContainer = require('../containers/commit-preview-container.js');
require('../../web.js');
require('../../event-kit.js');
require('atom');
require('../atom/uri-pattern.js');
require('url');
require('./stub-item.js');
require('../../index3.js');
require('../views/loading-view.js');
require('../controllers/commit-preview-controller.js');
require('../../helpers.js');
require('../../_commonjsHelpers.js');
require('../../index2.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../models/author.js');
require('../../index4.js');
require('../atom/commands.js');
require('../models/patch/file.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../atom/button.js');
require('../atom/octicon.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');

function CommitPreviewItemView(props) {
  // props.setTitle?.('Staged Changes');
  // props.setIconName?.('tasklist');
  // props.setSerializer?.(() => {
  //   return {
  //     deserializer: 'CommitPreviewStub',
  //     uri: CommitPreviewItem.buildURI(props.workingDirectory)
  //   };
  // });
  const paneItemContextValue = solid.useContext(lib_atom_paneItem.PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must exist beneath a PaneItem component');
  }
  const {
    params,
    openItem
  } = paneItemContextValue;
  let item = openItem.getPaneItem();
  let repository = () => props.workdirContextPool.getContext(params.workingDirectory).getRepository();
  if (item) {
    Object.assign(item, {
      getTitle() {
        return 'Staged Changes';
      },
      getIconName() {
        return 'tasklist';
      },
      focus() {
        initialFocus()?.focus();
      },
      observeEmbeddedTextEditor(cb) {
        setEditorCallbacks(prev => prev.concat([cb]));
      },
      hasTerminatedPendingState: false,
      terminatePendingState() {
        if (!this.hasTerminatedPendingState) {
          this.hasTerminatedPendingState = true;
        }
      },
      getWorkingDirectory() {
        return params.workingDirectory;
      }
    });
  }
  // useOverridePaneItem({
  //   ... CommitPreviewItem.OVERRIDES,
  //
  //   focus () {
  //     initialFocus()?.focus();
  //   },
  //
  //   observeEmbeddedTextEditor(cb) {
  //     setEditorCallbacks(prev => prev.concat([cb]));
  //   },
  //
  //   hasTerminatedPendingState: false,
  //
  //   terminatePendingState () {
  //     if (!this.hasTerminatedPendingState) {
  //       this.hasTerminatedPendingState = true;
  //     }
  //   },
  //
  //   getWorkingDirectory () {
  //     return workingDirectory();
  //   },
  //
  //   // TODO
  //   // serialize () {
  //   //   return {
  //   //     deserializer: 'github-solidjs:CommitPreviewItemView',
  //   //     uri: this.getURI()
  //   //   };
  //   // }
  // });
  let [editor, setEditor] = solid.createSignal();
  let [initialFocus, setInitialFocus] = solid.createSignal(null);
  let [editorCallbacks, setEditorCallbacks] = solid.createSignal([]);
  const destroy = () => item?.destroy();
  solid.createEffect(() => {
    let textEditor = editor();
    // @ts-ignore
    if (!textEditor?.isAlive()) return;
    for (let cb of editorCallbacks()) {
      cb(textEditor);
    }
  });
  return solid.createComponent(lib_containers_commitPreviewContainer, solid.mergeProps({
    itemType: 'CommitPreviewItem',
    get repository() {
      return repository();
    },
    destroy: destroy,
    refEditor: setEditor,
    refInitialFocus: setInitialFocus
  }, props, params, {
    get workingDirectory() {
      return params.workingDirectory;
    }
  }));
}
const CommitPreviewItem = {
  URI_PATTERN: 'atomx-github-solidjs://commit-preview?workdir={workingDirectory}',
  buildURI(workingDirectory) {
    return `atomx-github-solidjs://commit-preview?workdir=${encodeURIComponent(workingDirectory ?? '')}`;
  },
  OVERRIDES: {
    getTitle() {
      return 'Staged Changes';
    },
    getIconName() {
      return 'tasklist';
    }
  },
  View: CommitPreviewItemView
};

module.exports = CommitPreviewItem;
