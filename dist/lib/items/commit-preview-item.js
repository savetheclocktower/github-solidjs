'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_paneItem = require('../atom/pane-item.js');
var lib_containers_commitPreviewContainer = require('../containers/commit-preview-container.js');
require('../../web-A_fTijwr.js');
require('../../event-kit-C8-2dERA.js');
require('atom');
require('../atom/uri-pattern.js');
require('url');
require('./stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('../controllers/commit-preview-controller.js');
require('../../helpers-DimZuspN.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/commands.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('./issueish-detail-item.js');
require('../models/patch/file.js');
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
    return `atomx-github-solidjs://commit-preview?workdir=${encodeURIComponent(workingDirectory)}`;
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
