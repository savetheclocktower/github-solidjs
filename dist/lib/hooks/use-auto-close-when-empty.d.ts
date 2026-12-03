import MultiFilePatch from '../models/patch/multi-file-patch';
/**
 * How long a diff must stay empty before its item closes. File-system events
 * can produce a briefly empty diff that refills (e.g., during `git stash pop`,
 * a checkout, or a rebase), and closing on the first one would lose the item.
 */
export declare const AUTO_CLOSE_DELAY = 1000;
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
export declare function useAutoCloseWhenEmpty(options: AutoCloseWhenEmptyOptions): void;
