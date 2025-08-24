'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var atom = require('atom');
var lib_gitPromptServer = require('../../worker-manager.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../_commonjsHelpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('./pane-item.js');
require('../items/stub-item.js');
require('./uri-pattern.js');
require('url');
require('../../index2.js');
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('./octicon.js');
require('../../index4.js');
require('./commands.js');
require('./button.js');
require('../views/file-patch-meta-view.js');
require('./keystroke.js');
require('../models/model-observer.js');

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
    onDidClosePanel: lib_gitPromptServer.EMPTY_FUNCTION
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
