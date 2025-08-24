'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var atom = require('atom');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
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
require('./pane-item.js');
require('../../event-kit-C8-2dERA.js');
require('./uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('./commands.js');
require('./octicon.js');
require('./button.js');
require('../views/file-patch-meta-view.js');
require('./keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');

// workspace: object
// location: 'top' | 'bottom' | 'left' | 'right' | 'header' | 'footer' | 'modal'
// children: element
// options?: object
// onDidClosePanel?: function
// itemHolder?: RefHolder
function addPanelForLocation(workspace, location, options) {
  switch (location) {
    case 'top':
      return workspace.addTopPanel(options);
    case 'bottom':
      return workspace.addBottomPanel(options);
    case 'left':
      return workspace.addLeftPanel(options);
    case 'right':
      return workspace.addRightPanel(options);
    case 'header':
      return workspace.addHeaderPanel(options);
    case 'footer':
      return workspace.addFooterPanel(options);
    case 'modal':
      return workspace.addModalPanel(options);
    default:
      throw new Error('Unrecognized panel location');
  }
}
function Panel(rawProps) {
  const props = solid.mergeProps({
    options: {},
    onDidClosePanel: lib_atom_atomTextEditor.EMPTY_FUNCTION
  }, rawProps);
  const node = document.createElement('div');
  node.classList.add('atom-panel');
  let panel;
  let didDestroyDisposable = new atom.Disposable();
  const subscriptions = new atom.CompositeDisposable();
  const addOnDidDestroy = () => {
    didDestroyDisposable?.dispose();
    didDestroyDisposable = panel.onDidDestroy(() => props.onDidClosePanel(panel));
    subscriptions.add(didDestroyDisposable);
  };
  const createPanel = () => {
    let item = node;
    let options = solid.mergeProps(props.options, {
      item
    });
    panel = addPanelForLocation(props.workspace, props.location, options);
    addOnDidDestroy();
  };
  solid.onMount(() => createPanel());
  solid.createEffect(() => {
    if (!panel) return;
    if (props.onDidClosePanel) {
      addOnDidDestroy();
    }
  });
  solid.onCleanup(() => {
    subscriptions?.dispose();
    panel?.destroy();
  });
  return solid.createComponent(web.Portal, {
    mount: node,
    get children() {
      return props.children;
    }
  });
}

module.exports = Panel;
