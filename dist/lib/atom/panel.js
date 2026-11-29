'use strict';

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_helpers = require('../../helpers.js');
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
require('./uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('./base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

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
    onDidClosePanel: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  const node = document.createElement('div');
  node.classList.add('atom-panel');
  let panel;
  let didDestroyDisposable = new atom.Disposable();
  const subscriptions = new atom.CompositeDisposable();
  const addOnDidDestroy = () => {
    didDestroyDisposable?.dispose();
    const onDidClosePanel = props.onDidClosePanel;
    didDestroyDisposable = panel.onDidDestroy(() => onDidClosePanel(panel));
    subscriptions.add(didDestroyDisposable);
  };
  const createPanel = () => {
    let item = node;
    let options = solid.mergeProps(props.options, {
      item
    });
    panel = addPanelForLocation(workspace, props.location, options);
    addOnDidDestroy();
  };
  solid.onMount(() => createPanel());
  solid.createEffect(() => {
    if (!panel) return;
    addOnDidDestroy();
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
