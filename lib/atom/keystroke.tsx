import { KeymapManager, TextEditor, TextEditorElement } from 'atom';
import { Show, createEffect, createMemo, createSignal } from 'solid-js';
import * as _ from 'underscore-plus';

interface KeystrokeProps {
  keymaps: KeymapManager;
  command: string;
  target?: HTMLElement | TextEditorElement;
}

export default function Keystroke(props: KeystrokeProps) {
  // const [_keystrokes, setKeystrokes] = createSignal<string | null>(null);
  //
  // const findKeyBinding = (command, target) => {
  //   let specificBindings = props.keymaps.findKeyBindings({ command, target });
  //   let generalBindings = props.keymaps.findKeyBindings({ command });
  //
  //   let newKeybinding = specificBindings[0] ?? generalBindings[0];
  //   setKeystrokes(newKeybinding?.keystrokes ?? null);
  // };

  const keystrokes = createMemo<string | null>(() => {
    let command = props.command;
    let target = props.target;
    let specificBindings = props.keymaps.findKeyBindings({ command, target });
    let generalBindings = props.keymaps.findKeyBindings({ command });

    let newKeybinding = specificBindings[0] ?? generalBindings[0];
    return newKeybinding?.keystrokes ?? null;
    // setKeystrokes(newKeybinding?.keystrokes ?? null);
  });

  // createEffect(() => findKeyBinding(props.command, props.target));

  return (
    <Show when={!!keystrokes()}>
      <span class="keystroke">{_.humanizeKeystroke(keystrokes()!)}</span>
    </Show>
  );
}
