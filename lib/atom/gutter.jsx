import { createSignal, mergeProps, onCleanup, splitProps, createEffect, on, useContext } from 'solid-js';
import { Disposable } from 'event-kit';

import { TextEditorContext } from './atom-text-editor';
import { EMPTY_FUNCTION } from '../helpers';

// name: PropTypes.string.isRequired,
// priority: PropTypes.number.isRequired,
// visible: PropTypes.bool,
// type: PropTypes.oneOf(['line-number', 'decorated']),
// labelFn: PropTypes.func,
// onMouseDown: PropTypes.func,
// onMouseMove: PropTypes.func,

const GUTTER_PROPS = [
  'name',
  'priority',
  'visible',
  'type',
  'labelFn',
  'onMouseDown',
  'onMouseMove',
  'class'
];

/** @returns {Parameters<import('atom').TextEditor['addGutter']>[0]} */
function buildGutterOptions(props) {
  /** @type {{ name: string }} */
  let result = { name: '' };
  for (let prop of GUTTER_PROPS) {
    result[prop] = props[prop];
  }
  if (typeof result.name !== 'string') {
    throw new Error('Invalid gutter options!');
  }
  /** @type {{ name: string }} */
  return result;
}

function BareGutter(rawProps) {
  let props = mergeProps({
    visible: true,
    type: 'decorated',
    labelFn: EMPTY_FUNCTION
  }, rawProps);
  console.log('[BareGutter] props:', props);

  let [gutterProps] = splitProps(props, GUTTER_PROPS);

  const [gutter, setGutter] = createSignal(null);

  let sub = new Disposable();

  onCleanup(() => {
    try {
      sub.dispose();
    } catch (e) {
      // Gutter already destroyed; disregard.
    }
  });

  // Attach this gutter to the current editor.
  createEffect(() => {
    sub.dispose();
    sub = observeEditor(props.editor);
  });

  /** @param {import('atom').TextEditor} editor
  */
  const observeEditor = (editor) => {
    console.log('[BareGutter] observeEditor:', editor);

    setGutter((prev) => {
      prev?.destroy();
      let options = buildGutterOptions(gutterProps);
      return editor.addGutter(options);
    });
    return new Disposable(() => gutter().destroy());
  };

  return null;
}

export default function Gutter(props) {
  const editor = useContext(TextEditorContext);
  console.log('[Gutter] props:', props, 'editor:', editor);

  return (
    <BareGutter {...props} editor={editor} />
  );
}
