'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../atom/atom-text-editor.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_ui_select = require('../atom/ui/select.js');
require('atom');
require('../../helpers.js');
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
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../atom-environment.js');

function TabbableWrapper(rawProps) {
  const props = solid.mergeProps({
    autofocus: false
  }, rawProps);
  // All except these get passed along to the child component.
  const [_, rest] = solid.splitProps(props, ['component', 'tabGroup', 'autofocus']);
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
  solid.onCleanup(() => {
    let el = element();
    if (el) props.tabGroup.removeElement(el);
  });
  return [solid.createComponent(solid.Show, {
    get when() {
      return !!element();
    },
    get children() {
      return solid.createComponent(lib_atom_commands.default, {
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
    component: lib_atom_atomTextEditor.default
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
    component: lib_atom_ui_select
  }, props));
}
// function SelectElementWrapper (props) {
//   let selectRef;
//
//   return (
//     <div className="github-TabbableWrapper" ref={selectRef}>
//       <Commands target={ref}></Commands>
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
