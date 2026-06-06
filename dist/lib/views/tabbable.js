'use strict';

var web = require('../../web.js');
var index = require('../../index7.js');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_atom_commands = require('../atom/commands.js');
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
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');

function TabbableWrapper(rawProps) {
  const props = solid.mergeProps({
    autofocus: false,
    passCommands: false
  }, rawProps);
  // All except `component` get passed along to the child component.
  const [_, rest] = solid.splitProps(props, ['component']);
  let [element, setElement] = solid.createSignal();
  solid.createEffect(solid.on(element, (el, lastEl) => {
    if (el) el.tabIndex = -1;
    if (lastEl) {
      props.tabGroup.removeElement(lastEl);
    }
    addToTabGroup();
  }));
  const focusNext = event => {
    let el = element();
    if (!el) return;
    props.tabGroup.focusAfter(el);
    event.stopPropagation();
  };
  const focusPrevious = event => {
    let el = element();
    if (!el) return;
    props.tabGroup.focusBefore(el);
    event.stopPropagation();
  };
  const addToTabGroup = () => {
    let el = element();
    if (!el || props.tabGroup.hasElement(el)) return false;
    props.tabGroup.appendElement(el, props.autofocus);
    return true;
  };
  solid.onMount(() => addToTabGroup());
  return [solid.createComponent(solid.Show, {
    get when() {
      return !!element();
    },
    get children() {
      return solid.createComponent(lib_atom_commands.default, {
        get registry() {
          return props.commands;
        },
        get target() {
          return element();
        },
        get children() {
          return [solid.createComponent(lib_atom_commands.Command, {
            command: "core:focus-next",
            callback: focusNext
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:focus-previous",
            callback: focusPrevious
          })];
        }
      });
    }
  }), solid.createComponent(web.Dynamic, solid.mergeProps({
    ref(r$) {
      var _ref$ = setElement;
      typeof _ref$ === "function" ? _ref$(r$) : setElement = r$;
    },
    get component() {
      return props.component;
    }
  }, rest))];
}
function TabbableTextEditor(props) {
  return solid.createComponent(TabbableWrapper, solid.mergeProps({
    component: lib_gitPromptServer.AtomTextEditor
  }, props));
}
function TabbableInput(props) {
  return solid.createComponent(TabbableWrapper, solid.mergeProps({
    component: 'input'
  }, props));
}
function TabbableButton(props) {
  return solid.createComponent(TabbableWrapper, solid.mergeProps({
    component: 'button'
  }, props));
}
function TabbableSummary(props) {
  return solid.createComponent(TabbableWrapper, solid.mergeProps({
    component: 'summary'
  }, props));
}
// TODO: Select element.
function TabbableSelect(props) {
  return solid.createComponent(TabbableWrapper, solid.mergeProps({
    component: index.Select
  }, props));
}
// function SelectElementWrapper (props) {
//   let selectRef;
//
//   return (
//     <div className="github-TabbableWrapper" ref={selectRef}>
//       <Commands registry={props.commands} target={ref}></Commands>
//     </div>
//   );
// }
//

exports.TabbableButton = TabbableButton;
exports.TabbableInput = TabbableInput;
exports.TabbableSelect = TabbableSelect;
exports.TabbableSummary = TabbableSummary;
exports.TabbableTextEditor = TabbableTextEditor;
exports.TabbableWrapper = TabbableWrapper;
