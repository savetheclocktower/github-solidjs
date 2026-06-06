import {
  type Decoration,
  DecorationLayerOptions,
  type DecorationOptions,
  DisplayMarker,
  DisplayMarkerLayer,
  Disposable,
  LayerDecoration,
  MarkerLayer,
  TextEditor
} from 'atom';
import cx from 'classnames';
import {
  JSX,
  Show,
  createEffect,
  mergeProps,
  onCleanup,
  splitProps,
  useContext
} from 'solid-js';
import { Portal } from 'solid-js/web';

import { TextEditorContext } from './atom-text-editor';
import { DecorableContext } from './marker';
import { MarkerLayerContext } from './marker-layer';

const DECORATION_PROPS: Array<keyof DecorationOptions> = [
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

type Decorable = DisplayMarker | DisplayMarkerLayer;

function buildDecorationOptions(props: DecorationOptions) {
  let result: DecorationOptions = { ...props };
  return result;
}

function isMarkerLayer(item: any): item is MarkerLayer {
  return item.constructor.name === 'MarkerLayer';
}

function markerLayersAreEqual(
  markerLayer: MarkerLayer,
  comparisonLayer: MarkerLayer
) {
  return markerLayer === comparisonLayer;
}

function displayMarkerLayersAreEqual(
  displayMarkerLayer: DisplayMarkerLayer,
  comparisonLayer: DisplayMarkerLayer | MarkerLayer
) {
  if (isMarkerLayer(comparisonLayer)) {
    return markerLayersAreEqual(
      // @ts-ignore TODO: Fix types.
      displayMarkerLayer.bufferMarkerLayer as MarkerLayer,
      comparisonLayer
    );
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
function layerBelongsToEditor(layer: DisplayMarkerLayer, editor: TextEditor) {
  let comparisonLayer = editor.getMarkerLayer(Number(layer.id));
  if (!comparisonLayer) return false;
  return displayMarkerLayersAreEqual(layer, comparisonLayer);
}

/**
 * Check whether a `DisplayMarker` belongs to a `DisplayMarkerLayer`.
 */
function markerBelongsToLayer(
  marker: DisplayMarker,
  layer: DisplayMarkerLayer
) {
  // @ts-ignore TODO: Fix in `@pulsar/types`
  let comparisonMarker = layer.getMarker(marker.id);
  if (!comparisonMarker) return false;
  return comparisonMarker === marker;
}

/**
 * Check whether a `DisplayMarker` belongs to a `TextEditor` — either directly
 * or via membership in a layer that belongs to the editor.
 */
function markerBelongsToEditor(
  marker: DisplayMarker,
  editor: TextEditor,
  layer?: DisplayMarkerLayer
) {
  // @ts-ignore
  let comparisonMarker = editor.getMarker(marker.id);
  if (comparisonMarker) {
    return comparisonMarker === marker;
  } else if (layer) {
    return (
      markerBelongsToLayer(marker, layer) && layerBelongsToEditor(layer, editor)
    );
  }
  return false;
}

interface ExtraBareDecorationProps {
  editor: TextEditor;
  layer?: DisplayMarkerLayer;
  marker?: DisplayMarker;
  decorateMethod?: 'decorateMarker' | 'decorateMarkerLayer';
}

type BareDecorationProps = DecorationProps & ExtraBareDecorationProps;
type BareDecorationPropsWithDefaults = BareDecorationProps & {
  decorateMethod: string;
};

function BareDecoration(rawProps: BareDecorationProps) {
  let props: BareDecorationPropsWithDefaults = mergeProps(
    {
      decorateMethod: 'decorateMarker'
    } satisfies Partial<ExtraBareDecorationProps>,
    rawProps
  );

  let [decorationProps] = splitProps(props, DECORATION_PROPS);

  let decoration: Decoration | LayerDecoration;
  let subEditor = new Disposable();
  let subDecorable = new Disposable();
  let subGutter = new Disposable();

  let node: HTMLDivElement | undefined;

  if (props.type && ['gutter', 'overlay', 'block'].includes(props.type)) {
    node = document.createElement('div');
    node.className = cx('react-atom-decoration', props.class);
  }

  // Some kinds of decorations just apply a class name to an empty element.
  // Others inject arbitrary content into the editor.
  const usesItem = () => node !== null;

  const observeParents = () => {
    let { editor, marker, layer, decorateMethod } = props;

    decoration?.destroy();
    // @ts-ignore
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

    // console.warn('[BareDecoration] Proceeding to creation!', decorationTarget);

    // Delay decoration creation when it's a gutter type; instead wait for the
    // `Gutter` to be added to the editor first.
    if (props.type === 'gutter') {
      if (!props.gutterName) {
        throw new Error(
          'You are trying to decorate a gutter but did not supply the `gutterName` prop.'
        );
      }
      subGutter = editor.observeGutters((gutter) => {
        // @ts-ignore
        if (
          gutter.name &&
          gutter.name === props.gutterName &&
          decorationTarget
        ) {
          createDecoration(editor, decorateMethod, decorationTarget);
        }
      });
      return;
    }
    if (decorationTarget) {
      createDecoration(editor, decorateMethod, decorationTarget);
    }
  };

  const createDecoration = (
    editor: TextEditor,
    decorateMethod: 'decorateMarker' | 'decorateMarkerLayer',
    target: Decorable
  ) => {
    let opts = buildDecorationOptions(decorationProps);
    if (usesItem() && node) opts.item = node;
    if (decorateMethod === 'decorateMarker') {
      decoration = editor.decorateMarker(target as DisplayMarker, opts);
    } else {
      decoration = editor.decorateMarkerLayer(
        target as DisplayMarkerLayer,
        opts as DecorationLayerOptions
      );
    }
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
    <Show when={node && usesItem()}>
      <Portal mount={node!}>
        <div class="atom-solidjs-portal-dummy">{props.children}</div>
      </Portal>
    </Show>
  );
}

/**
 * Props that don't map directly to options that can be specified in
 * `decorateMarker` or `decorateMarkerLayer`.
 */
interface ExtraDecorationProps {
  gutterName?: string;
  children?: JSX.Element;
}

type DecorationProps = DecorationOptions &
  ExtraDecorationProps & {
    editor?: TextEditor;
    decorable?: DisplayMarker | DisplayMarkerLayer;
  };

/**
 * Apply decorations to the nearest ancestor {@link DisplayMarker} or
 * {@link DisplayMarkerLayer}.
 *
 * You may also apply a decoration to a pre-existing {@link DisplayMarker} or
 * {@link DisplayMarkerLayer} by passing it as the `decorable` prop.
 */
export default function Decoration(props: DecorationProps) {
  const editorContextValue = useContext(TextEditorContext);
  const decorable = useContext(DecorableContext);
  const markerLayer = useContext(MarkerLayerContext);

  const { editor: editorFromContext } = editorContextValue ?? {};
  let {
    layerRef,
    markerRef,
    decorateMethod: decorateMethodFromContext
  } = decorable ?? {};

  let layer = () => markerLayer ?? layerRef;
  let editor = () => editorFromContext ?? props.editor;

  let marker = () => {
    if (isDisplayMarker(props.decorable)) {
      return props.decorable;
    } else if (markerRef) {
      return markerRef;
    }
  };

  if (!editor()) {
    throw new Error(
      'Decoration must designate a TextEditor via either props or context'
    );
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

  return (
    <BareDecoration
      {...props}
      editor={editor()!}
      layer={layer()}
      marker={marker()}
      decorateMethod={decorateMethod()}
    />
  );
}

function isDisplayMarker(decorable: any): decorable is DisplayMarker {
  if (!decorable) return false;
  return decorable.constructor.name === 'DisplayMarker';
}
