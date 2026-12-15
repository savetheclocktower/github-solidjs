'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-AtomTextEditor-container>`);
// Props on the view component that correspond exactly to properties on the
// `TextEditor` instance. When any of these change, we should automatically
// update the corresponding property on our `TextEditor`.
const MODEL_PROPS = ['mini', 'readOnly', 'placeholderText', 'lineNumberGutterVisible', 'autoHeight', 'autoWidth', 'softWrapped'];
const EMPTY_CLASS = 'github-AtomTextEditor-empty';
const TextEditorContext = solid.createContext();
/**
 * Construct an instance of `TextEditor`.
 *
 * To populate it with text content, create a {@link TextBuffer} and set its
 * content to some text.
 *
 * You can specify markers, marker layers, and decorations within the editor
 * by using the {@link Marker}, {@link MarkerLayer}, and {@link Decoration}
 * components as descendants of `AtomTextEditor`.
 */
function AtomTextEditor(rawProps) {
  const props = solid.mergeProps({
    didChangeCursorPosition: lib_helpers.EMPTY_FUNCTION,
    didAddSelection: lib_helpers.EMPTY_FUNCTION,
    didChangeSelectionRange: lib_helpers.EMPTY_FUNCTION,
    didDestroySelection: lib_helpers.EMPTY_FUNCTION,
    hideEmptiness: false,
    preselect: false,
    tabIndex: 0
  }, rawProps);
  // Split off the props that can be updated directly via `TextEditor#update`.
  const [modelProps] = solid.splitProps(props, MODEL_PROPS);
  const subs = new atom.CompositeDisposable();
  let refParent;
  let refElement;
  let refModel;
  const observeSelections = selection => {
    let selectionSubs = new atom.CompositeDisposable(selection.onDidChangeRange(props.didChangeSelectionRange),
    // eslint-disable-next-line solid/reactivity -- (false positive)
    selection.onDidDestroy(() => {
      selectionSubs.dispose();
      subs.remove(selectionSubs);
      props.didDestroySelection(selection);
    }));
    subs.add(selectionSubs);
    props.didAddSelection(selection);
  };
  const observeEmptiness = () => {
    if (!refModel || !refElement) return;
    if (refModel.isEmpty() && props.hideEmptiness) {
      refElement.classList.add(EMPTY_CLASS);
    } else {
      refElement.classList.remove(EMPTY_CLASS);
    }
  };
  // const contains = (element) => {
  //   return elementRef?.contains(element) ?? false;
  // };
  //
  // const focus = () => {
  //   requestAnimationFrame(() => elementRef?.focus());
  // };
  const buffer = solid.untrack(() => props.buffer);
  // `buffer` can be specified at construction time, but it cannot be passed
  // to `TextEditor#update`.
  refModel = new atom.TextEditor({
    ...modelProps,
    buffer
  });
  const refModelPropValue = solid.untrack(() => props.refModel);
  if (refModelPropValue) {
    lib_helpers.assignRef(refModelPropValue, refModel);
  }
  refModel.getElement().tabIndex = solid.untrack(() => props.tabIndex);
  refElement = refModel.getElement();
  solid.untrack(() => {
    if (props.ref) {
      lib_helpers.assignRef(props.ref, refElement);
    }
    if (props.class) {
      refElement.classList.add(props.class);
    }
    if (props.preselect) {
      refModel.selectAll();
    }
  });
  solid.untrack(() => {
    subs.add(refModel.onDidChangeCursorPosition(props.didChangeCursorPosition), refModel.observeSelections(observeSelections), refModel.onDidChange(observeEmptiness));
  });
  let hideEmptiness = solid.untrack(() => props.hideEmptiness);
  if (hideEmptiness) {
    if (refModel.isEmpty()) {
      refElement.classList.add(EMPTY_CLASS);
    } else {
      refElement.classList.remove(EMPTY_CLASS);
    }
  }
  solid.onMount(() => {
    refParent.appendChild(refModel.getElement());
  });
  // Update the `TextEditor` instance whenever the model props themselves
  // change.
  solid.createEffect(() => refModel.update(modelProps));
  solid.onCleanup(() => {
    refModel?.destroy();
    subs?.dispose();
  });
  // We render a container into which we inject the `TextEditor`’s element upon
  // mount.
  //
  // We also render a context provider that all of this component’s children
  // render into. This allows, e.g., a `Marker` component to describe a marker
  // for this specific editor without redundantly requiring a separate `editor`
  // prop.
  return [(() => {
    var _el$ = _tmpl$();
    var _ref$ = refParent;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refParent = _el$;
    return _el$;
  })(), solid.createComponent(TextEditorContext.Provider, {
    value: {
      editor: refModel
    },
    get children() {
      return props.children;
    }
  })];
}

exports.TextEditorContext = TextEditorContext;
exports.default = AtomTextEditor;
