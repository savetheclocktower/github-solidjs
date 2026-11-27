import { Select as SolidSelect } from '@thisbeyond/solid-select';
import { ComponentProps, onCleanup, onMount } from 'solid-js';

import { useAtom } from '../../atom-environment';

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
export default function Select(props: SelectProps) {
  const { keymaps } = useAtom();
  let wrapper: HTMLDivElement | undefined;

  const interceptEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    // Open: let `solid-select` close the list.
    if (wrapper?.querySelector('.solid-select-list')) return;
    // Closed: keep the event from `solid-select`, and resolve it as Pulsar
    // would have.
    event.stopPropagation();
    keymaps.handleKeyboardEvent(event);
  };

  onMount(() => {
    // Capture phase, so this runs before `solid-select`'s own handler on the
    // input.
    wrapper?.addEventListener('keydown', interceptEscape, true);
    onCleanup(() =>
      wrapper?.removeEventListener('keydown', interceptEscape, true)
    );
  });

  return (
    <div class="github-Select" style={{ display: 'contents' }} ref={wrapper}>
      <SolidSelect {...props} />
    </div>
  );
}
