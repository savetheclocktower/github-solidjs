import type {
  CursorPositionChangedEvent,
  Selection,
  SelectionChangedEvent,
  TextEditorElement
} from 'atom';
import { CompositeDisposable, TextBuffer, TextEditor } from 'atom';
import {
  createContext,
  createEffect,
  JSX,
  mergeProps,
  onCleanup,
  onMount,
  Ref,
  splitProps,
  untrack
} from 'solid-js';

import { assignRef, EMPTY_FUNCTION } from '../helpers';
import { RefCallback } from '../utils/types';

import type Decoration from './decoration';
import type Marker from './marker';
import type MarkerLayer from './marker-layer';

interface TextEditorUpdateProps {
  /**
   * Whether the editor is a “mini” editor — i.e., one line. Defaults to
   * `false`.
   */
  mini?: boolean;
  /**
   * Whether the editor is read-only. Defaults to `false`.
   */
  readOnly?: boolean;
  /**
   * Placeholder text to set within the editor; will disappear once the user
   * enters text.
   */
  placeholderText?: string;
  /**
   * Whether the gutter that displays line numbers should be shown. Defaults to
   * `true`.
   */
  lineNumberGutterVisible?: boolean;
  /**
   * Whether the editor should determine its own height. Defaults to `true`.
   */
  autoWidth?: boolean;
  /**
   * Whether the editor should wrap long lines. Defaults to `false`, meaning
   * long lines of text will overflow the editor along the X-axis and trigger a
   * horizontal scrollbar.
   */
  autoHeight?: boolean;

  /**
   * Whether the editor should wrap long lines of text. Defaults to `false`,
   * meaning that long lines will trigger a horizontal scrollbar.
   */
  softWrapped?: boolean;

  /**
   * Whether the editor should show invisible characters. Defaults to `false`.
   */
  showInvisibles?: boolean;

  /**
   * Whether the editor should be scrollable past the end of the content.
   * Defaults to `false`.
   */
  scrollPastEnd?: boolean;
}

interface TextEditorConstructorProps {
  /**
   * The buffer that determines the contents of the editor. You may load a file
   * from disk or create an ad-hoc buffer to hold arbitrary text.
   */
  buffer?: TextBuffer;
  /**
   * Determines the order in which this editor is visited when the user presses
   * the <kbd>Tab</kbd> key.
   */
  tabIndex?: number;
  /**
   * Whether to add a special “empty” class name onto the editor element when
   * the editor contents are empty.
   */
  hideEmptiness?: boolean;
  /**
   * Whether to create the editor with all its text contents initially
   * selected.
   */
  preselect?: boolean;
  /** Fires when the cursor position changes. */
  didChangeCursorPosition?: (event: CursorPositionChangedEvent) => unknown;
  /** Fires when a new cursor or selection is added to the editor. */
  didAddSelection?: (event: Selection) => unknown;
  /** Fires when the range of an editor selection changes. */
  didChangeSelectionRange?: (event: SelectionChangedEvent) => unknown;
  /**
   * Fires when a specific selection is destroyed — for instance, when multiple
   * cursors are reduced to a single cursor.
   */
  didDestroySelection?: (selection: Selection) => unknown;
}

interface ExtraTextEditorProps {
  /**
   * A ref for setting the `TextEditor` instance. This value will be available
   * on mount. Use this if you need to call some methods on `TextEditor`
   * imperatively.
   */
  refModel?: RefCallback<TextEditor>;

  /** A ref for setting the editor’s custom element. */
  ref?: Ref<TextEditorElement>;

  /** Any custom class names you want to set on the element. */
  class?: string;

  /**
   * Any children to render. These children _will not_ be used to determine the
   * content of the text editor; they can only be used to create markers,
   * marker layers, and decorations.
   */
  children?: JSX.Element;
}

export type TextEditorProps = TextEditorUpdateProps &
  TextEditorConstructorProps &
  ExtraTextEditorProps;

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
export default function AtomTextEditor(rawProps: TextEditorProps) {
  const props = mergeProps(
    {
      didChangeCursorPosition: EMPTY_FUNCTION,
      didAddSelection: EMPTY_FUNCTION,
      didChangeSelectionRange: EMPTY_FUNCTION,
      didDestroySelection: EMPTY_FUNCTION,
      hideEmptiness: false,
      preselect: false,
      tabIndex: 0
    },
    rawProps
  );

  // Split off the props that can be updated directly via `TextEditor#update`.
  const [modelProps] = splitProps(props, MODEL_PROPS);

  const subs = new CompositeDisposable();

  let refParent: HTMLDivElement | undefined;
  let refElement: TextEditorElement | undefined;
  let refModel: TextEditor | undefined;

  const observeSelections = (selection: Selection) => {
    let selectionSubs = new CompositeDisposable(
      selection.onDidChangeRange(props.didChangeSelectionRange),
      // eslint-disable-next-line solid/reactivity -- (false positive)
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
    if (!refModel || !refElement) return;
    if (refModel.isEmpty() && props.hideEmptiness) {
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

  const buffer = untrack(() => props.buffer);

  // `buffer` can be specified at construction time, but it cannot be passed
  // to `TextEditor#update`.
  refModel = new TextEditor({ ...modelProps, buffer });

  const refModelPropValue = untrack(() => props.refModel);

  if (refModelPropValue) {
    assignRef(refModelPropValue, refModel);
  }

  refModel.getElement().tabIndex = untrack(() => props.tabIndex);
  refElement = refModel.getElement();

  untrack(() => {
    if (props.ref) {
      assignRef(props.ref, refElement);
    }

    if (props.class) {
      refElement.classList.add(props.class);
    }

    if (props.preselect) {
      refModel.selectAll();
    }
  });

  untrack(() => {
    subs.add(
      refModel.onDidChangeCursorPosition(props.didChangeCursorPosition),
      refModel.observeSelections(observeSelections),
      refModel.onDidChange(observeEmptiness)
    );
  });

  let hideEmptiness = untrack(() => props.hideEmptiness);

  if (hideEmptiness) {
    if (refModel.isEmpty()) {
      refElement.classList.add(EMPTY_CLASS);
    } else {
      refElement.classList.remove(EMPTY_CLASS);
    }
  }

  onMount(() => {
    refParent!.appendChild(refModel.getElement());
  });

  // Update the `TextEditor` instance whenever the model props themselves
  // change.
  createEffect(() => refModel.update(modelProps));

  onCleanup(() => {
    refModel?.destroy();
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
      <TextEditorContext.Provider value={{ editor: refModel }}>
        {props.children}
      </TextEditorContext.Provider>
    </>
  );
}
