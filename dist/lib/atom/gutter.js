'use strict';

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
require('../package-config.js');
require('../items/file-patch-pane-item.js');
require('./base-pane-item.js');
require('../../event-kit.js');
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
  let [gutterProps] = solid.splitProps(props, GUTTER_PROPS);
  // Add this gutter to the editor; re-add it if any gutter option changes.
  solid.createEffect(() => {
    const added = props.editor.addGutter(buildGutterOptions(gutterProps));
    solid.onCleanup(() => {
      try {
        added.destroy();
      } catch {
        // Already destroyed along with its editor; disregard.
      }
    });
  });
  return null;
}
/**
 * A component that represents a gutter for an `AtomTextEditor`.
 *
 * Declare a gutter in order to add one of the given name to an editor — either
 * derived from context (when declared as a descendant of the `AtomTextEditor`
 * SolidJS component) or via the `editor` prop (when you need to add a gutter
 * to a preexisting editor).
 *
 * Unlike other components that act on text editors, this one accepts no
 * children. You may target a gutter from a `Decoration` component via its
 * name, not via parent/child relationship. A good pattern is to declare a
 * `Gutter`, then declare any associated `Marker`s as siblings. The `Marker`s
 * could then have child `Decoration` components that target the gutter by
 * name.
 *
 * @example
 * ```tsx
 * <>
 *   <Gutter name="github-comment-icon" type="decorated" />
 *   <Marker bufferRange={range}>
 *     <Decoration type="gutter" gutterName="github-comment-icon" />
 *   </Marker>
 * </>
 * ```
 */
function Gutter(props) {
  const editor = solid.untrack(() => {
    if (props.editor) return props.editor;
    const editorContextValue = solid.useContext(lib_atom_atomTextEditor.TextEditorContext);
    if (!editorContextValue) {
      throw new Error(`Gutter must be a descendant of an 'AtomTextEditor' or else specify an editor via the 'editor' prop`);
    }
    return editorContextValue.editor;
  });
  return solid.createComponent(BareGutter, solid.mergeProps(props, {
    editor: editor
  }));
}

module.exports = Gutter;
