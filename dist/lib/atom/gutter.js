'use strict';

var eventKit = require('../../event-kit.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('./atom-text-editor.js');
require('../../web.js');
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
require('./uri-pattern.js');
require('url');
require('../../file-patch-pane-item.js');
require('../../base-pane-item.js');
require('../models/author.js');

const GUTTER_PROPS = ['name', 'priority', 'visible', 'type', 'labelFn', 'onMouseDown', 'onMouseMove', 'class'];
function buildGutterOptions(props) {
  let result = {
    name: '',
    ...props
  };
  if (typeof result.name !== 'string') {
    throw new Error('Invalid gutter options!');
  }
  if (!('priority' in result) || !('type' in result)) {
    console.log('[Gutter] RESULT:', result);
    throw new Error('Missing required properties!');
  }
  return result;
}
function BareGutter(rawProps) {
  let props = solid.mergeProps({
    visible: true,
    type: 'decorated',
    labelFn: _ld => ''
  }, rawProps);
  console.log('[BareGutter] props:', props);
  let [gutterProps] = solid.splitProps(props, GUTTER_PROPS);
  const [gutter, setGutter] = solid.createSignal(null);
  let sub = new eventKit.eventKitExports.Disposable();
  solid.onCleanup(() => {
    try {
      sub.dispose();
    } catch (e) {
      // Gutter already destroyed; disregard.
    }
  });
  // Attach this gutter to the current editor.
  solid.createEffect(() => {
    sub.dispose();
    sub = observeEditor(props.editor);
  });
  const observeEditor = editor => {
    setGutter(prev => {
      prev?.destroy();
      let options = buildGutterOptions(gutterProps);
      return editor.addGutter(options);
    });
    return new eventKit.eventKitExports.Disposable(() => gutter()?.destroy());
  };
  return null;
}
function Gutter(props) {
  const editorContextValue = solid.useContext(lib_atom_atomTextEditor.TextEditorContext);
  if (!editorContextValue) {
    throw new Error(`Gutter must be a descendant of an AtomTextEditor`);
  }
  const {
    editor
  } = editorContextValue;
  return solid.createComponent(BareGutter, solid.mergeProps(props, {
    editor: editor
  }));
}

module.exports = Gutter;
