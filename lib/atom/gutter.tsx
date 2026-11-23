import {
  type Gutter,
  type GutterOptions,
  LineDataExtended,
  TextEditor
} from 'atom';
import {
  createEffect,
  mergeProps,
  onCleanup,
  splitProps,
  untrack,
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

  let [gutterProps] = splitProps(props, GUTTER_PROPS);

  // Add this gutter to the editor; re-add it if any gutter option changes.
  createEffect(() => {
    const added = props.editor.addGutter(buildGutterOptions(gutterProps));
    onCleanup(() => {
      try {
        added.destroy();
      } catch {
        // Already destroyed along with its editor; disregard.
      }
    });
  });

  return null;
}

type GutterProps = GutterOptions & {
  editor?: TextEditor;
};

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
export default function Gutter(props: GutterProps) {
  const editor = untrack(() => {
    if (props.editor) return props.editor;
    const editorContextValue = useContext(TextEditorContext);
    if (!editorContextValue) {
      throw new Error(
        `Gutter must be a descendant of an 'AtomTextEditor' or else specify an editor via the 'editor' prop`
      );
    }
    return editorContextValue.editor;
  });

  return <BareGutter {...props} editor={editor} />;
}
