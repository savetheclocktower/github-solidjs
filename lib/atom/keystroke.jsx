import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import * as _ from 'underscore-plus';

// keymaps: PropTypes.shape({
//   findKeyBindings: PropTypes.func.isRequired,
// }).isRequired,
// command: PropTypes.string.isRequired,
// refTarget: RefHolderPropType,
export default function Keystroke (props) {
  // Should keep the binding in sync whenever any of the relevant props change.
  // const keybinding = createMemo(() => {
  //   console.log('[Keystroke] Looking for keybindings for command', props.command, 'on target', props.target);
  //   return props.keymaps.findKeyBindings({
  //     command: props.command,
  //     target: props.target
  //   });
  // });

  const [keystrokes, setKeystrokes] = createSignal(null);

  const findKeyBinding = (command, target) => {
    console.log('[Keystroke] Looking up command', command, 'and target', target, 'on', props.keymaps);
    let specificBindings = props.keymaps.findKeyBindings({ command, target });
    let generalBindings = props.keymaps.findKeyBindings({ command });

    console.log('[Keystroke] Bindings: specific =', specificBindings, 'general =', generalBindings);

    let newKeybinding = specificBindings[0] ?? generalBindings[0];
    setKeystrokes(newKeybinding?.keystrokes ?? null);
  };

  createEffect(() => findKeyBinding(props.command, props.target));

  createEffect(() => console.log('[Keystroke] keystroke:', keystrokes()));

  return (
    <Show when={!!keystrokes()}>
      <span class="keystroke">{_.humanizeKeystroke(keystrokes())}</span>
    </Show>
  );
}
