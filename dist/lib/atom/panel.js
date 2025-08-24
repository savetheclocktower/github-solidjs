'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var atom = require('atom');
var lib_atom_atomTextEditor = require('../../helpers.js');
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
require('./pane-item.js');
require('../../event-kit.js');
require('./uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index3.js');
require('../views/loading-view.js');
require('../models/author.js');
require('../../index4.js');
require('./commands.js');
require('../models/patch/file.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('./button.js');
require('./octicon.js');
require('../views/file-patch-meta-view.js');
require('./keystroke.js');
require('../models/model-observer.js');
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
