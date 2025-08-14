import { createMemo } from 'solid-js';
// @ts-ignore typedefs are wrong?
import { humanizeKeystroke } from 'underscore-plus';

// keymaps: PropTypes.shape({
//   findKeyBindings: PropTypes.func.isRequired,
// }).isRequired,
// command: PropTypes.string.isRequired,
// refTarget: RefHolderPropType,
export default function Keystroke (props) {
  // Should keep the binding in sync whenever any of the relevant props change.
  const keybinding = createMemo(() => {
    props.keymaps.findKeyBindings({
      command: props.command,
      target: props.target
    });
  });

  return (
    // @ts-ignore
    <span class="keystroke">{humanizeKeystroke(keybinding().keystrokes)}</span>
  );
}
