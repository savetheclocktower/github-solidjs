import { createEffect, createSignal, mergeProps, onMount, onCleanup, useContext, on, Show } from 'solid-js';
import { Portal } from 'solid-js/web';
import { Disposable } from 'event-kit';
import cx from 'classnames';

import { createItem } from '../helpers';
import { TextEditorContext } from './atom-text-editor';
import { DecorableContext } from './marker';

const DECORATION_PROPS = [
  'type',
  'className',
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

function buildDecorationOptions (props) {
  let result = {};
  for (let prop of DECORATION_PROPS) {
    result[prop] = props[prop];
  }
  return result;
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


// editor: RefHolderPropType.isRequired,
// decorable: RefHolderPropType.isRequired,
// decorateMethod: PropTypes.oneOf(['decorateMarker', 'decorateMarkerLayer']),
// item: RefHolderPropType,
// children: PropTypes.node,
// ...decorationPropTypes,
function BareDecoration (rawProps) {
  let props = mergeProps({
    decorateMethod: 'decorateMarker'
  }, rawProps);

  let decoration;
  let subEditor = new Disposable();
  let subDecorable = new Disposable();
  let subGutter = new Disposable();

  let node = null;
  let item = null;

  if (['gutter', 'overlay', 'block'].includes(props.type)) {
    node = document.createElement('div');
    node.className = cx('react-atom-decoration', props.class);
  }

  const usesItem = () => node !== null;

  createEffect(() => {
    on(
      [
        () => props.editor,
        () => props.decorable
      ],
      (
        [currentEditor, currentDecorable],
        [prevEditor, prevDecorable]
      ) => {
        if (
          prevEditor !== currentEditor ||
          prevDecorable !== currentDecorable
        ) {
          observeParents();
        }
      }
    )
  });

  const observeParents = () => {
    decoration?.destroy();
    let editorIsValid = !(props.editor?.isDestroyed() ?? true);
    let decorableIsValid = !(props.decorable?.isDestroyed() ?? true);

    // Ensure the `Marker` or `MarkerLayer` corresponds to the context's
    // `TextEditor`.
    let decorableMatches = false;
    let decorable = props.decorable;
    let editor = props.editor;
    if (decorable && editor) {
      let layer = decorable.layer ?? decorable;
      let displayLayer = editor.getMarkerLayer(layer.id);
      if (displayLayer && (displayLayer === layer || displayLayer.bufferMarkerLayer === layer)) {
        decorableMatches = true;
      }
    }

    if (!editorIsValid || !decorableIsValid || !decorableMatches) {
      return;
    }

    // Delay decoration creation when it's a gutter type; instead wait for the
    // `Gutter` to be added to the editor first.
    if (props.type === 'gutter') {
      if (!props.gutterName) {
        throw new Error('You are trying to decorate a gutter but did not supply the `gutterName` prop.');
      }
      subGutter = editor.observeGutters((gutter) => {
        if (gutter.name === props.gutterName) {
          createDecoration();
        }
      });
      return;
    }

    createDecoration();
  };

  const createDecoration = () => {
    if (usesItem() && !item) {
      item = createItem(node, props.item);
    }

    let opts = buildDecorationOptions(props);
    opts.item = item;
    decoration = props.editor[props.decorateMethod](props.decorable, opts);
  };

  onCleanup(() => {
    decoration?.destroy();
    subEditor?.dispose();
    subDecorable?.dispose();
    subGutter?.dispose();
  });

  return (
    <Show when={usesItem()}>
      <Portal mount={node}>
        {props.children}
      </Portal>
    </Show>
  );
}

export default function Decoration (props) {
  const editor = useContext(TextEditorContext);
  const decorable = useContext(DecorableContext);

  return (
    <BareDecoration
      {...props}
      editor={editor}
      decorable={decorable}
    />
  );
}
