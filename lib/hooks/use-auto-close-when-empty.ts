import { createEffect, onCleanup } from 'solid-js';

import MultiFilePatch from '../models/patch/multi-file-patch';
import { configKey } from '../package-config';

import { useConfig } from './use-config';

/**
 * How long a diff must stay empty before its item closes. File-system events
 * can produce a briefly empty diff that refills (e.g., during `git stash pop`,
 * a checkout, or a rebase), and closing on the first one would lose the item.
 */
export const AUTO_CLOSE_DELAY = 1000;

export interface AutoCloseWhenEmptyOptions {
  /** The diff currently shown, or `undefined` while it loads. */
  patch: () => MultiFilePatch | undefined;
  /** Whether the item was restored from a previous session. */
  wasRestored: () => boolean;
  /** Closes the item. */
  close: () => unknown;
  delay?: number;
}

/**
 * When the `closeEmptyChangeItems` setting is on, closes a diff's item once
 * it has had nothing to show for `delay` milliseconds.
 *
 * An item whose first diff is empty stays open, since the user just asked to
 * see it, unless it was restored from a previous session. Once it has shown
 * changes, it closes like any other.
 */
export function useAutoCloseWhenEmpty(options: AutoCloseWhenEmptyOptions) {
  const enabled = useConfig<boolean>(configKey('closeEmptyChangeItems'));
  const delay = options.delay ?? AUTO_CLOSE_DELAY;

  let seenFirstPatch = false;
  let eligible = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const cancel = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  onCleanup(cancel);

  const isEmpty = (patch: MultiFilePatch | undefined) =>
    !!patch && !patch.anyPresent();

  createEffect(() => {
    const patch = options.patch();
    const on = !!enabled();
    if (!patch) return;

    if (!seenFirstPatch) {
      seenFirstPatch = true;
      eligible = !isEmpty(patch) || options.wasRestored();
    } else if (!isEmpty(patch)) {
      eligible = true;
    }

    if (!on || !eligible || !isEmpty(patch)) {
      cancel();
      return;
    }

    if (timer === null) {
      timer = setTimeout(() => {
        timer = null;
        // Close only if the diff is still empty and the setting still on.
        if (enabled() && isEmpty(options.patch())) options.close();
      }, delay);
    }
  });
}
