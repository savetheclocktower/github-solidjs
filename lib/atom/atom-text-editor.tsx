import {
  createContext,
  createEffect,
  JSX,
  mergeProps,
  onCleanup,
  onMount,
  Ref,
  splitProps
} from 'solid-js';
import { CompositeDisposable, TextBuffer, TextEditor } from 'atom';

import type { 
  CursorPositionChangedEvent,
  Selection,
  SelectionChangedEvent,
  TextEditorElement,
  Workspace
} from 'atom';

import { EMPTY_FUNCTION } from '../helpers';

interface TextEditorUpdateProps {
  /**
   * Whether the editor is a “mini” editor — i.e., one line. Defaults to
   * `false`.
   */
  mini?: boolean
  /**
   * Whether the editor is read-only. Defaults to `false`.
   */
  readOnly?: boolean
  /**
   * Placeholder text to set within the editor; will disappear once the user
   * enters text.
   */
  placeholderText?: string
  /**
   * Whether the gutter that displays line numbers should be shown. Defaults to
   * `true`.
   */
  lineNumberGutterVisible?: boolean
  /**
   * Whether the editor should determine its own height. Defaults to `true`.
   */
  autoWidth?: boolean
  /**
   * Whether the editor should wrap long lines. Defaults to `false`, meaning
   * long lines of text will overflow the editor along the X-axis and trigger a
   * horizontal scrollbar.
   */
  autoHeight?: boolean

  /**
   * Whether the editor should wrap long lines of text. Defaults to `false`,
   * meaning that long lines will trigger a horizontal scrollbar.
   */
  softWrapped?: boolean
}

interface TextEditorConstructorProps {
  /**
   * The buffer that determines the contents of the editor. You may load a file
   * from disk or create an ad-hoc buffer to hold arbitrary text.
   */
  buffer: TextBuffer
  /**
   * Determines the order in which this editor is visited when the user presses
   * the <kbd>Tab</kbd> key.
   */
  tabIndex?: number
  /**
   * Whether to add a special “empty” class name onto the editor element when
   * the editor contents are empty.
   */
  hideEmptiness?: boolean
  /**
   * Whether to create the editor with all its text contents initially
   * selected.
   */
  preselect?: boolean
  /** Fires when the cursor position changes. */
  didChangeCursorPosition?: (event: CursorPositionChangedEvent) => unknown
  /** Fires when a new cursor or selection is added to the editor. */
  didAddSelection?: (event: Selection) => unknown
  /** Fires when the range of an editor selection changes. */
  didChangeSelectionRange?: (event: SelectionChangedEvent) => unknown
  /**
   * Fires when a specific selection is destroyed — for instance, when multiple
   * cursors are reduced to a single cursor.
   */
  didDestroySelection?: (selection: Selection) => unknown
}

interface ExtraTextEditorProps {
  /**
   * A ref for setting the `TextEditor` instance. This value will be available
   * on mount. Use this if you need to call some methods on `TextEditor`
   * imperatively.
   */
  ref?: Ref<TextEditor>

  /** A ref for setting the editor’s custom element. */
  refElement?: Ref<TextEditorElement>

  /** Any custom class names you want to set on the element. */
  class?: string

  /**
   * Any children to render. These children _will not_ be used to determine the
   * content of the text editor; they can only be used to create markers,
   * marker layers, and decorations.
   */
  children?: JSX.Element

  workspace?: Workspace
}

type TextEditorProps = &
  TextEditorUpdateProps &
  TextEditorConstructorProps &
  ExtraTextEditorProps

// Props on the view component that correspond exactly to properties on the
// `TextEditor` instance. When any of these change, we should automatically
// update the corresponding property on our `TextEditor`.

const MODEL_PROPS: Array<keyof TextEditorUpdateProps> = [
  'mini',
  'readOnly',
  'placeholderText',
  'lineNumberGutterVisible',
  'autoHeight',
  'autoWidth',
  'softWrapped'
];

const EMPTY_CLASS = 'github-AtomTextEditor-empty';

export const TextEditorContext = createContext<{ editor: TextEditor }>();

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
export default function AtomTextEditor (rawProps: TextEditorProps) {
  const props = mergeProps({
    didChangeCursorPosition: EMPTY_FUNCTION,
    didAddSelection: EMPTY_FUNCTION,
    didChangeSelectionRange: EMPTY_FUNCTION,
    didDestroySelection: EMPTY_FUNCTION,
    hideEmptiness: false,
    preselect: false,
    tabIndex: 0
  }, rawProps);

  // Split off the props that can be updated directly via `TextEditor#update`.
  const [modelProps] = splitProps(props, MODEL_PROPS);

  const subs = new CompositeDisposable();

  let refParent: HTMLDivElement | undefined;
  let refElement: TextEditorElement | undefined;
  let refEditor: TextEditor | undefined;

  const observeSelections = (selection) => {
    let selectionSubs = new CompositeDisposable(
      selection.onDidChangeRange(props.didChangeSelectionRange),
      selection.onDidDestroy(() => {
        selectionSubs.dispose();
        subs.remove(selectionSubs);
        props.didDestroySelection(selection);
      })
    );
    subs.add(selectionSubs);
    props.didAddSelection(selection);
  };

  const observeEmptiness = () => {
    if (!refEditor || !refElement) return;
    if (refEditor.isEmpty() && props.hideEmptiness) {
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

  // `buffer` can be specified at construction time, but it cannot be passed
  // to `TextEditor#update`.
  refEditor = new TextEditor({ ...modelProps, buffer: props.buffer });

  if (typeof props.ref === 'function') {
    props.ref(refEditor);
  } else {
    props.ref = refEditor;
  }

  refEditor.getElement().tabIndex = props.tabIndex;
  refElement = refEditor.getElement();

  if (typeof props.refElement === 'function') {
    props.refElement(refElement);
  } else {
    props.refElement = refElement;
  }

  if (props.class) {
    refElement.classList.add(props.class);
  }

  if (props.preselect) {
    refEditor.selectAll();
  }

  subs.add(
    refEditor.onDidChangeCursorPosition(props.didChangeCursorPosition),
    refEditor.observeSelections(observeSelections),
    refEditor.onDidChange(observeEmptiness)
  );

  if (props.hideEmptiness) {
    if (refEditor.isEmpty()) {
      refElement.classList.add(EMPTY_CLASS);
    } else {
      refElement.classList.remove(EMPTY_CLASS);
    }
  }

  onMount(() => {
    refParent!.appendChild(refEditor.getElement());
  });

  // Update the `TextEditor` instance whenever the model props themselves
  // change.
  createEffect(() => refEditor.update(modelProps));

  onCleanup(() => {
    refEditor?.destroy();
    subs?.dispose();
  });

  // We render a container into which we inject the `TextEditor`’s element upon
  // mount.
  //
  // We also render a context provider that all of this component’s children
  // render into. This allows, e.g., a `Marker` component to describe a marker
  // for this specific editor without redundantly requiring a separate `editor`
  // prop.
  return (
    <>
      <div class="github-AtomTextEditor-container" ref={refParent} />
      <TextEditorContext.Provider value={{ editor: refEditor }}>
        {props.children}
      </TextEditorContext.Provider>
    </>
  )
}
