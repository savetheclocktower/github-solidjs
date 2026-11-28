import { TextEditorElement } from 'atom';
import { createMemo, Show } from 'solid-js';
import * as _ from 'underscore-plus';

import { useAtom } from '../atom-environment';

interface KeystrokeProps {
  command: string;
  target?: HTMLElement | TextEditorElement;
}

export default function Keystroke(props: KeystrokeProps) {
  const { keymaps } = useAtom();
  const keystrokes = createMemo<string | null>(() => {
    let command = props.command;
    let target = props.target;
    let specificBindings = keymaps.findKeyBindings({ command, target });
    let generalBindings = keymaps.findKeyBindings({ command });

    // With a target, only its own bindings apply.
    let newKeybinding = target ? specificBindings[0] : generalBindings[0];
    return newKeybinding?.keystrokes ?? null;
  });

  return (
    <Show when={!!keystrokes()}>
      <span class="keystroke">{_.humanizeKeystroke(keystrokes()!)}</span>
    </Show>
  );
}
