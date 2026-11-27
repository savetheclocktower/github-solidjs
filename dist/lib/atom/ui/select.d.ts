import { Select as SolidSelect } from '@thisbeyond/solid-select';
import { ComponentProps } from 'solid-js';
type SelectProps = ComponentProps<typeof SolidSelect>;
/**
 * `solid-select`'s `Select`, adapted to Pulsar's keymap.
 *
 * While the option list is open, `solid-select` handles its keys itself and
 * stops them, so Pulsar's bindings for those keys (like `tab` →
 * `core:focus-next`) don't also fire. But once the list is closed, it treats
 * Escape as "blur the input," which drops focus to `<body>`. Here, Escape on
 * a closed list goes to Pulsar's keymap instead, as it would from any other
 * field: by default it dispatches `core:cancel` (which, e.g., cancels a
 * dialog), and focus stays where it is unless a handler moves it.
 */
export default function Select(props: SelectProps): import("solid-js").JSX.Element;
export {};
