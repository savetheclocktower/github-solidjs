import { createSignal, mergeProps, onMount, splitProps, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import Commands, { Command } from '../atom/commands';
import AtomTextEditor from '../atom/atom-text-editor';

// component: Component
// tabGroup: TabGroup
// autofocus?: boolean
// commands: Commands['registry']
// passCommands?: boolean
export function TabbableWrapper (rawProps) {
  const props = mergeProps({
    autofocus: false
  }, rawProps);

  // All except `component` get passed along to the child component.
  const [_, rest] = splitProps(props, ['component']);

  let [element, setElement] = createSignal(null);

  const focusNext = (event) => {
    if (!element()) return;
    props.tabGroup.focusAfter(element);
    event.stopPropagation();
  };

  const focusPrevious = (event) => {
    if (!element()) return;
    props.tabGroup.focusBefore(element);
    event.stopPropagation();
  };

  const onDidSetElement = (element) => {
    setElement(element);
    addToTabGroup();
  };

  const setRef = (element) => {
    onDidSetElement(element);
  };

  const addToTabGroup = () => {
    if (!element() || props.tabGroup.hasElement(element())) return false;
    props.tabGroup.appendElement(element, props.autofocus);
    return true;
  };

  onMount(() => addToTabGroup());

  return (
    <>
      <Show when={!!element()}>
        <Commands registry={props.commands} target={element}>
          <Command command="core:focus-next" callback={focusNext} />
          <Command command="core:focus-previous" callback={focusPrevious} />
        </Commands>
      </Show>
      <Dynamic
        ref={setRef}
        component={props.component}
        tabIndex={-1}
        setElement={onDidSetElement}
        {...rest}
      />
    </>
  );
}

export function TabbableTextEditor (props) {
  return (
    <TabbableWrapper component={AtomTextEditor} {...props} />
  );
}

export function TabbableInput (props) {
  return (
    <TabbableWrapper component={'input'} {...props} />
  );
}

export function TabbableButton (props) {
  return (
    <TabbableWrapper component={'button'} {...props} />
  );
}

export function TabbableSummary (props) {
  return (
    <TabbableWrapper component={'summary'} {...props} />
  );
}

// TODO: Select element.

export function TabbableSelect (props) {
  return (
    <TabbableWrapper component={'select'} {...props} />
  );
}


// function SelectElementWrapper (props) {
//   let selectRef;
//
//   return (
//     <div className="github-TabbableWrapper" ref={selectRef}>
//       <Commands registry={props.commands} target={ref}></Commands>
//     </div>
//   );
// }
//
