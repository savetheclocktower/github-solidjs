import { createSignal, mergeProps, onMount, splitProps, Show, Component, createEffect, on } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import Commands, { Command } from '../atom/commands';
import AtomTextEditor from '../atom/atom-text-editor';
import TabGroup from '../tab-group';
import { CommandRegistry } from 'atom';

interface TabbableProps {
  component: Component;
  tabGroup: TabGroup;
  commands: CommandRegistry;

  autofocus?: boolean;
  passCommands?: boolean;
}
export function TabbableWrapper (rawProps: TabbableProps) {
  const props: Required<TabbableProps> = mergeProps({
    autofocus: false,
    passCommands: false
  }, rawProps);

  // All except `component` get passed along to the child component.
  const [_, rest] = splitProps(props, ['component']);

  let [element, setElement] = createSignal<HTMLElement | undefined>();

  createEffect(
    on(element, (el, lastEl) => {
      if (el) el.tabIndex = -1;
      if (lastEl) {
        props.tabGroup.removeElement(lastEl);
      }
      addToTabGroup();
    })
  );

  const focusNext = (event) => {
    let el = element();
    if (!el) return;
    props.tabGroup.focusAfter(el);
    event.stopPropagation();
  };

  const focusPrevious = (event) => {
    let el = element();
    if (!el) return;
    props.tabGroup.focusBefore(el);
    event.stopPropagation();
  };

  const addToTabGroup = () => {
    let el = element();
    if (!el || props.tabGroup.hasElement(el)) return false;
    props.tabGroup.appendElement(el, props.autofocus);
    return true;
  };

  onMount(() => addToTabGroup());

  return (
    <>
      <Show when={!!element()}>
        <Commands registry={props.commands} target={element()!}>
          <Command command="core:focus-next" callback={focusNext} />
          <Command command="core:focus-previous" callback={focusPrevious} />
        </Commands>
      </Show>
      <Dynamic
        ref={setElement}
        component={props.component}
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
