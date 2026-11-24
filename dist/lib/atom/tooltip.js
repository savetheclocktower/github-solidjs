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
require('../items/file-patch-pane-item.js');
require('./base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

const VERBATIM_OPTION_PROPS = ['title', 'html', 'placement', 'trigger', 'keyBindingCommand', 'keyBindingTarget'];
function Tooltip(rawProps) {
  const {
    tooltips: manager
  } = lib_atomEnvironment.useAtom();
  let props = solid.mergeProps({
    getItemComponent: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  let tipSub = new atom.Disposable();
  let node = document.createElement('div');
  node.classList.add('react-atom-tooltip');
  const setupTooltip = () => {
    if (!props.target) return new atom.Disposable();
    const [verbatimOptionProps] = solid.splitProps(props, VERBATIM_OPTION_PROPS);
    let options = verbatimOptionProps;
    if (props.class !== undefined) {
      options.class = props.class;
    }
    if (props.showDelay !== undefined || props.hideDelay !== undefined) {
      const delayDefaults = props.trigger === 'hover' || props.trigger === undefined ? {
        show: 1000,
        hide: 100
      } : {
        show: 0,
        hide: 0
      };
      options.delay = {
        show: props.showDelay ?? delayDefaults.show,
        hide: props.hideDelay ?? delayDefaults.hide
      };
    }
    if (props.children) {
      options.item = node;
    }
    return manager.add(props.target, options);
  };
  solid.createEffect(() => {
    tipSub.dispose();
    if (props.target === null) return;
    tipSub = setupTooltip();
    if (props.ref) {
      lib_helpers.assignRef(props.ref, tipSub);
    }
  });
  solid.onCleanup(() => tipSub.dispose());
  return solid.createComponent(solid.Show, {
    get when() {
      return !!props.children;
    },
    get children() {
      return solid.createComponent(web.Portal, {
        mount: node,
        get children() {
          return props.children;
        }
      });
    }
  });
}

module.exports = Tooltip;
