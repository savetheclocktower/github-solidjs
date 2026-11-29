'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('./atom-text-editor.js');
var lib_atom_markerLayer = require('../../marker.js');
require('../../_commonjsHelpers.js');
require('atom');
require('../../helpers.js');
require('../../index.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<div class=atom-solidjs-portal-dummy>`);
const DECORATION_PROPS = ['type', 'class', 'style', 'onlyHead', 'onlyEmpty', 'onlyNonEmpty', 'omitEmptyLastRow', 'position', 'order', 'avoidOverflow', 'gutterName'];
function buildDecorationOptions(props) {
  let result = {
    ...props
  };
  return result;
}
function isMarkerLayer(item) {
  return item.constructor.name === 'MarkerLayer';
}
function markerLayersAreEqual(markerLayer, comparisonLayer) {
  return markerLayer === comparisonLayer;
}
function displayMarkerLayersAreEqual(displayMarkerLayer, comparisonLayer) {
  if (isMarkerLayer(comparisonLayer)) {
    return markerLayersAreEqual(
    // @ts-ignore TODO: Fix types.
    displayMarkerLayer.bufferMarkerLayer, comparisonLayer);
  }
  if (displayMarkerLayer.id !== comparisonLayer.id) return false;
  // @ts-ignore TODO: Fix types.
  if (displayMarkerLayer.displayLayer !== comparisonLayer.displayLayer) {
    return false;
  }
  return true;
}
/**
 * Check whether a `DisplayMarkerLayer` belongs to a `TextEditor`.
 */
function layerBelongsToEditor(layer, editor) {
  let comparisonLayer = editor.getMarkerLayer(layer.id);
  if (!comparisonLayer) return false;
  return displayMarkerLayersAreEqual(layer, comparisonLayer);
}
/**
 * Check whether a `DisplayMarker` belongs to a `DisplayMarkerLayer`.
 */
function markerBelongsToLayer(marker, layer) {
  let comparisonMarker = layer.getMarker(marker.id);
  if (!comparisonMarker) return false;
  return comparisonMarker === marker;
}
/**
 * Check whether a `DisplayMarker` belongs to a `TextEditor` — either directly
 * or via membership in a layer that belongs to the editor.
 */
function markerBelongsToEditor(marker, editor, layer) {
  let comparisonMarker = editor.getMarker(marker.id);
  if (comparisonMarker) {
    return comparisonMarker === marker;
  } else if (layer) {
    return markerBelongsToLayer(marker, layer) && layerBelongsToEditor(layer, editor);
  }
  return false;
}
function BareDecoration(rawProps) {
  let props = solid.mergeProps({
    decorateMethod: 'decorateMarker'
  }, rawProps);
  let [decorationProps] = solid.splitProps(props, DECORATION_PROPS);
  let decoration;
  // Editor is fixed over the lifetime of the component.
  const editor = solid.untrack(() => props.editor);
  // So is type; it'd be weird if that changed.
  const type = solid.untrack(() => props.type);
  // Some kinds of decorations just apply a class name to an empty element.
  // Others inject arbitrary content into the editor, which needs an element to
  // render into.
  let node = undefined;
  if (type && ['gutter', 'overlay', 'block'].includes(type)) {
    node = document.createElement('div');
  }
  solid.createEffect(solid.on(() => props.class, newClass => {
    if (node) node.className = index.cx('react-atom-decoration', newClass);
  }));
  const createDecoration = (editor, decorateMethod, target, opts) => {
    decoration?.value.destroy();
    if (node) opts.item = node;
    if (decorateMethod === 'decorateMarker') {
      decoration = {
        kind: 'marker',
        value: editor.decorateMarker(target, opts)
      };
    } else {
      decoration = {
        kind: 'layer',
        value: editor.decorateMarkerLayer(target, opts)
      };
    }
  };
  solid.onCleanup(() => decoration?.value.destroy());
  // Decoration shouldn't happen until an editor is visible.
  solid.createEffect(() => {
    let {
      marker,
      layer,
      decorateMethod
    } = props;
    // Read every option tracked so that any change recreates the decoration.
    let opts = buildDecorationOptions(decorationProps);
    decoration?.value.destroy();
    let editorIsValid = !(editor?.isDestroyed() ?? true);
    let decorableIsValid = true;
    if (layer) {
      decorableIsValid = !layer.isDestroyed();
    } else if (marker) {
      decorableIsValid = !marker.isDestroyed();
    }
    // Ensure the `Marker` or `MarkerLayer` corresponds to the context's
    // `TextEditor`.
    let decorableMatches = false;
    if (editor) {
      // Sanity check: if we've been given a layer or marker (or both), assert
      // that this is the correct editor.
      if (layer) {
        if (layerBelongsToEditor(layer, editor)) {
          decorableMatches = true;
        }
      } else if (marker) {
        if (markerBelongsToEditor(marker, editor, layer)) {
          decorableMatches = true;
        }
      }
    }
    // If we have a marker, that's what we're decorating. Otherwise we're
    // decorating all the markers of a given layer.
    let decorationTarget = marker ?? layer;
    if (!editorIsValid || !decorableIsValid || !decorableMatches) {
      return;
    }
    // Delay decoration creation when it's a gutter type; instead wait for the
    // `Gutter` to be added to the editor first.
    if (type === 'gutter') {
      const gutterName = props.gutterName;
      if (!gutterName) {
        throw new Error('You are trying to decorate a gutter but did not supply the `gutterName` prop.');
      }
      const sub = editor.observeGutters(gutter => {
        if (gutter.name && gutter.name === gutterName && decorationTarget) {
          createDecoration(editor, decorateMethod, decorationTarget, {
            ...opts
          });
        }
      });
      solid.onCleanup(() => sub.dispose());
      return;
    }
    if (decorationTarget) {
      createDecoration(editor, decorateMethod, decorationTarget, opts);
    }
  });
  // TODO: Create convenience class around SolidJS’s `Portal` that
  // automatically wraps the inner content in a `div` with a known class name.
  //
  // If we don't do this, SolidJS will wrap the content in its own bare `div`
  // (for confusing internal reasons), so if we do it ourselves, we can at
  // least have more control over its styling.
  //
  // Such a wrapper `div` would have its own class name that we could target in
  // the CSS; we'd want it to do `display: contents` cases so we could pretend
  // the `div` isn't even there.
  return solid.createComponent(solid.Show, {
    when: node,
    get children() {
      return solid.createComponent(web.Portal, {
        mount: node,
        get children() {
          var _el$ = _tmpl$();
          web.insert(_el$, () => props.children);
          return _el$;
        }
      });
    }
  });
}
/**
 * Apply decorations to the nearest ancestor {@link DisplayMarker} or
 * {@link DisplayMarkerLayer}.
 *
 * You may also apply a decoration to a pre-existing {@link DisplayMarker} or
 * {@link DisplayMarkerLayer} by passing it as the `decorable` prop.
 */
function Decoration(props) {
  const editorContextValue = solid.useContext(lib_atom_atomTextEditor.TextEditorContext);
  const decorable = solid.useContext(lib_atom_markerLayer.DecorableContext);
  const markerLayer = solid.useContext(lib_atom_markerLayer.MarkerLayerContext);
  const {
    editor: editorFromContext
  } = editorContextValue ?? {};
  let {
    layerRef,
    markerRef,
    decorateMethod: decorateMethodFromContext
  } = decorable ?? {};
  // A layer passed as `decorable` wins over one from context.
  let layer = () => isDisplayMarkerLayer(props.decorable) ? props.decorable : markerLayer ?? layerRef;
  let editor = solid.untrack(() => editorFromContext ?? props.editor);
  let marker = () => {
    if (isDisplayMarker(props.decorable)) {
      return props.decorable;
    } else if (markerRef) {
      return markerRef();
    }
  };
  if (!editor) {
    throw new Error('Decoration must designate a TextEditor via either props or context');
  }
  const decorateMethod = () => {
    if (decorateMethodFromContext) {
      return decorateMethodFromContext;
    } else if (layer()) {
      return 'decorateMarkerLayer';
    } else {
      return 'decorateMarker';
    }
  };
  return solid.createComponent(BareDecoration, solid.mergeProps(props, {
    editor: editor,
    get layer() {
      return layer();
    },
    get marker() {
      return marker();
    },
    get decorateMethod() {
      return decorateMethod();
    }
  }));
}
function isDisplayMarkerLayer(decorable) {
  if (!decorable) return false;
  return decorable.constructor.name === 'DisplayMarkerLayer';
}
function isDisplayMarker(decorable) {
  if (!decorable) return false;
  return decorable.constructor.name === 'DisplayMarker';
}

module.exports = Decoration;
