import { KeymapManager, TextEditorElement } from 'atom';
import { Show, createMemo } from 'solid-js';
import * as _ from 'underscore-plus';

interface KeystrokeProps {
  keymaps: KeymapManager;
  command: string;
  target?: HTMLElement | TextEditorElement;
}

export default function Keystroke(props: KeystrokeProps) {
  const keystrokes = createMemo<string | null>(() => {
    let command = props.command;
    let target = props.target;
    let specificBindings = props.keymaps.findKeyBindings({ command, target });
    let generalBindings = props.keymaps.findKeyBindings({ command });

    let newKeybinding = specificBindings[0] ?? generalBindings[0];
    return newKeybinding?.keystrokes ?? null;
  });

  return (
    <Show when={!!keystrokes()}>
      <span class="keystroke">{_.humanizeKeystroke(keystrokes()!)}</span>
    </Show>
  );
}
