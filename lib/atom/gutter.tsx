import {
  type Gutter,
  type GutterOptions,
  LineDataExtended,
  TextEditor
} from 'atom';
import { Disposable } from 'event-kit';
import {
  createEffect,
  createSignal,
  mergeProps,
  onCleanup,
  splitProps,
  useContext
} from 'solid-js';

import { TextEditorContext } from './atom-text-editor';

const GUTTER_PROPS: Array<keyof GutterOptions> = [
  'name',
  'priority',
  'visible',
  'type',
  'labelFn',
  'onMouseDown',
  'onMouseMove',
  'class'
];

function buildGutterOptions(props: Partial<GutterOptions>) {
  let result: Partial<GutterOptions> = { name: '', ...props };
  if (typeof result.name !== 'string') {
    throw new Error('Invalid gutter options!');
  }
  if (!('priority' in result) || !('type' in result)) {
    console.log('[Gutter] RESULT:', result);
    throw new Error('Missing required properties!');
  }
  return result as GutterOptions;
}

type BareGutterProps = GutterOptions & { editor: TextEditor };

function BareGutter(rawProps: BareGutterProps) {
  let props = mergeProps(
    {
      visible: true,
      type: 'decorated' as GutterOptions['type'],
      labelFn: (_ld: LineDataExtended) => ''
    } satisfies Partial<GutterOptions>,
    rawProps
  );
  console.log('[BareGutter] props:', props);

  let [gutterProps] = splitProps(props, GUTTER_PROPS);

  const [gutter, setGutter] = createSignal<Gutter | null>(null);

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

  const observeEditor = (editor: TextEditor) => {
    setGutter((prev) => {
      prev?.destroy();
      let options = buildGutterOptions(gutterProps);
      return editor.addGutter(options);
    });
    return new Disposable(() => gutter()?.destroy());
  };

  return null;
}

export default function Gutter(props: GutterOptions) {
  const editorContextValue = useContext(TextEditorContext);
  if (!editorContextValue) {
    throw new Error(`Gutter must be a descendant of an AtomTextEditor`);
  }
  const { editor } = editorContextValue;

  return <BareGutter {...props} editor={editor} />;
}
