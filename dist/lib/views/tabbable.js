'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
require('atom');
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
require('../atom/pane-item.js');
require('../../event-kit-C8-2dERA.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('./loading-view.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('./observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('./commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');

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
    component: lib_atom_atomTextEditor.AtomTextEditor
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
    component: 'select'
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
