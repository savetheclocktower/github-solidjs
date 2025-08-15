import { createEffect, createSignal, mergeProps, onMount, onCleanup, useContext, on, Show } from 'solid-js';
import { Portal } from 'solid-js/web';
import { Disposable } from 'event-kit';
import cx from 'classnames';

import { createItem } from '../helpers';
import { TextEditorContext } from './atom-text-editor';
import { DecorableContext } from './marker';
import { MarkerLayerContext } from './marker-layer';

const DECORATION_PROPS = [
  'type',
  'class',
  'style',
  'onlyHead',
  'onlyEmpty',
  'onlyNonEmpty',
  'omitEmptyLastRow',
  'position',
  'order',
  'avoidOverflow',
  'gutterName'
];

function buildDecorationOptions(props) {
  let result = {};
  for (let prop of DECORATION_PROPS) {
    result[prop] = props[prop];
  }
  return result;
}

function markerLayersAreEqual(markerLayer, comparisonLayer) {
  return markerLayer === comparisonLayer;
}

function displayMarkerLayersAreEqual(displayMarkerLayer, comparisonLayer) {
  if (comparisonLayer.constructor.name !== 'DisplayMarkerLayer') {
    return markerLayersAreEqual(displayMarkerLayer.bufferMarkerLayer, comparisonLayer);
  }
  if (displayMarkerLayer.id !== comparisonLayer.id) return false;
  if (displayMarkerLayer.displayLayer !== comparisonLayer.displayLayer) return false;
  return true;
}

/**
 * Check whether a `DisplayMarkerLayer` belongs to a `TextEditor`.
 *
 * @param {import('atom').DisplayMarkerLayer} layer
 * @param {import('atom').TextEditor} editor
 */
function layerBelongsToEditor(layer, editor) {
  let comparisonLayer = editor.getMarkerLayer(Number(layer.id));
  if (!comparisonLayer) return false;
  return displayMarkerLayersAreEqual(layer, comparisonLayer);
}

/**
 * Check whether a `DisplayMarker` belongs to a `DisplayMarkerLayer`.
 *
 * @param {import('atom').DisplayMarker} marker
 * @param {import('atom').DisplayMarkerLayer} layer
 */
function markerBelongsToLayer(marker, layer) {
  // @ts-ignore TODO: Fix in `@pulsar/types`
  let comparisonMarker = layer.getMarker(marker.id);
  if (!comparisonMarker) return false;
  return comparisonMarker === marker;
}

/**
 * Check whether a `DisplayMarker` belongs to a `TextEditor` — either directly
 * or via membership in a layer that belongs to the editor.
 *
 * @param {import('atom').DisplayMarker} marker
 * @param {import('atom').TextEditor} editor
 * @param {import('atom').DisplayMarkerLayer=} layer
 */
function markerBelongsToEditor(marker, editor, layer = null) {
  // @ts-ignore
  let comparisonMarker = editor.getMarker(marker.id);
  if (comparisonMarker) {
    return comparisonMarker === marker;
  } else if (layer) {
    return markerBelongsToLayer(marker, layer) && layerBelongsToEditor(layer, editor);
  }
  return false;
}

/**
 * @typedef ExtraBareDecorationProps
 * @property {import('atom').TextEditor} editor
 * @property {import('atom').DisplayMarkerLayer=} layer
 * @property {import('atom').DisplayMarker=} marker
 * @property {'decorateMarker' | 'decorateMarkerLayer'=} decorateMethod
 */
function BareDecoration(rawProps) {
  let props = mergeProps({
    decorateMethod: 'decorateMarker'
  }, rawProps);

  let decoration;
  let subEditor = new Disposable();
  let subDecorable = new Disposable();
  let subGutter = new Disposable();

  let node = null;

  if (['gutter', 'overlay', 'block'].includes(props.type)) {
    node = document.createElement('div');
    node.className = cx('react-atom-decoration', props.class);
    console.log('[BareDecoration] created element:', node);
  } else {
    node = null;
  }

  // Some kinds of decorations just apply a class name to an empty element.
  // Others inject arbitrary content into the editor.
  const usesItem = () => node !== null;

  const observeParents = () => {
    let { editor, marker, layer, decorateMethod } = props;

    decoration?.destroy();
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
          // console.debug('[BareDecoration] Layer belongs to this editor!');
          decorableMatches = true;
        }
      } else if (marker) {
        if (markerBelongsToEditor(marker, editor, layer)) {
          // console.debug('[BareDecoration] Marker belongs to this editor!');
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

    // console.warn('[BareDecoration] Proceeding to creation!', decorationTarget);

    // Delay decoration creation when it's a gutter type; instead wait for the
    // `Gutter` to be added to the editor first.
    if (props.type === 'gutter') {
      if (!props.gutterName) {
        throw new Error('You are trying to decorate a gutter but did not supply the `gutterName` prop.');
      }
      subGutter = editor.observeGutters((gutter) => {
        if (gutter.name === props.gutterName) {
          createDecoration(editor, decorateMethod, decorationTarget);
        }
      });
      return;
    }

    createDecoration(editor, decorateMethod, decorationTarget);
  };

  const createDecoration = (editor, decorateMethod, target) => {
    let opts = buildDecorationOptions(props);
    if (usesItem() && node) opts.item = node;
    decoration = editor[decorateMethod](target, opts);
  };

  onCleanup(() => {
    decoration?.destroy();
    subEditor?.dispose();
    subDecorable?.dispose();
    subGutter?.dispose();
  });

  // Decoration shouldn't happen until an editor is visible.
  createEffect(() => observeParents());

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
  return (
    <Show when={usesItem()}>
      <Portal mount={node}>
        <div class="atom-solidjs-portal-dummy">
          {props.children}
        </div>
      </Portal>
    </Show>
  );
}

// DECORATION PROP TYPES
// type: PropTypes.oneOf(['line', 'line-number', 'highlight', 'overlay', 'gutter', 'block']).isRequired,
// class: PropTypes.string,
// style: PropTypes.string,
// onlyHead: PropTypes.bool,
// onlyEmpty: PropTypes.bool,
// onlyNonEmpty: PropTypes.bool,
// omitEmptyLastRow: PropTypes.bool,
// position: PropTypes.oneOf(['head', 'tail', 'before', 'after']),
// order: PropTypes.number,
// avoidOverflow: PropTypes.bool,
// gutterName: PropTypes.string,

// Props that don't map directly to options that can be specified in
// `decorateMarker` or `decorateMarkerLayer`.
/**
 * @typedef ExtraDecorationProps
 *
 * @property {string=} gutterName The name of the gutter you'll be decorating.
 * @property {import('solid-js').JSX.Element=} children
 */

/**
 * @typedef {import('atom').DecorationOptions & ExtraDecorationProps} DecorationProps
 */

/**
 * Apply decorations to the nearest ancestor {@link Marker} or
 * {@link MarkerLayer}.
 *
 * @param {DecorationProps} props
 */
export default function Decoration(props) {
  const editor = useContext(TextEditorContext);
  const decorable = useContext(DecorableContext);
  const markerLayer = useContext(MarkerLayerContext);

  let { layerRef, markerRef, decorateMethod } = (decorable ?? {});

  let layer = () => markerLayer ?? layerRef;

  return (
    <BareDecoration
      {...props}
      editor={editor}
      layer={layer()}
      marker={markerRef}
      decorateMethod={decorateMethod}
    />
  );
}
