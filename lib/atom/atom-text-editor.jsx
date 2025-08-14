import {
  createContext,
  createEffect,
  mergeProps,
  onCleanup,
  onMount,
  splitProps
} from 'solid-js';
import { CompositeDisposable, TextEditor } from 'atom';
import { EMPTY_FUNCTION } from '../helpers';

// UPDATE
// mini: boolean
// readOnly: boolean
// placeholderText: string
// lineNumberGutterVisible: string
// autoHeight: boolean
// autoWidth: boolean
// softWrapped: boolean

// CREATION
// buffer: Buffer

// tabIndex: number
// hideEmptiness: boolean
// preselect: boolean
//
// didChangeCursorPosition: function
// didAddSelection: function
// didChangeSelectionRange: function
// didDestroySelection: function
//
// ref: Ref
// refModel: Ref

// Props on the view component that correspond exactly to properties on the
// `TextEditor` instance. When any of these change, we should automatically
// update the corresponding property on our `TextEditor`.
const MODEL_PROPS = [
  'mini',
  'readOnly',
  'placeholderText',
  'lineNumberGutterVisible',
  'autoHeight',
  'autoWidth',
  'softWrapped'
];

const EMPTY_CLASS = 'github-AtomTextEditor-empty';

export const TextEditorContext = createContext();

export default function AtomTextEditor (rawProps) {
  const props = mergeProps({
    didChangeCursorPosition: EMPTY_FUNCTION,
    didAddSelection: EMPTY_FUNCTION,
    didChangeSelectionRange: EMPTY_FUNCTION,
    didDestroySelection: EMPTY_FUNCTION,
    hideEmptiness: false,
    preselect: false,
    tabIndex: 0
  }, rawProps);

  const [modelProps] = splitProps(props, MODEL_PROPS);

  const subs = new CompositeDisposable();

  /** @type {HTMLDivElement} */
  let refParent;
  /** @type {HTMLElement} */
  let refElement;
  /** @type {import('atom').TextEditor} */
  let refEditor;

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

  refEditor = new TextEditor({ ...modelProps, buffer: props.buffer });
  if (typeof props.ref === 'function') {
    props.ref?.(refEditor);
  }
  refEditor.getElement().tabIndex = props.tabIndex;
  refElement = refEditor.getElement();
  if (props.className) {
    // @ts-ignore
    refEditor.getElement().classList.add(props.className);
  }
  if (props.preselect) {
    refEditor.selectAll();
  }
  if (typeof props.refElement === 'function') {
    props.refElement?.(refElement);
  }
  subs.add(
    refEditor.onDidChangeCursorPosition(props.didChangeCursorPosition),
    refEditor.observeSelections(observeSelections),
    refEditor.onDidChange(observeEmptiness)
  );

  if (refEditor.isEmpty() && props.hideEmptiness) {
    refElement.classList.add(EMPTY_CLASS);
  }

  onMount(() => {
    console.error('AtomTextEditor mounted at', performance.now());
    // console.log('…and assigned refEditor:', refEditor, 'to ref:', props.ref);
    refParent.appendChild(refEditor.getElement());
    // props.setElement?.(refEditor.getElement());
    // @ts-ignore
    // @ts-ignore
    // refParent.appendChild(refEditor.getElement());
    // @ts-ignore
    // if (typeof props.refElement === 'function') {
    //   props.refElement?.(refElement);
    // }
    // props.refElement = refElement;
  });

  onCleanup(() => {
    refEditor?.destroy();
    subs?.dispose();
  });

  // Update the `TextEditor` instance whenever the model props themselves
  // change.
  createEffect(() => refEditor?.update(modelProps))

  return (
    <>
      <div class="github-AtomTextEditor-container" ref={refParent} />
      <TextEditorContext.Provider value={refEditor}>
        {props.children}
      </TextEditorContext.Provider>
    </>
  )
}
