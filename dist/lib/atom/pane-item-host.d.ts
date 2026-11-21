import { Workspace } from 'atom';
import { JSX } from 'solid-js';
import BasePaneItem from './base-pane-item';
/** A pane item class that a `PaneItemHost` can manage. */
export interface PaneItemType<T extends BasePaneItem> {
    new (uri: string): T;
    /** Whether this class handles the given URI. */
    matches(uri: string): boolean;
}
interface PaneItemHostProps<T extends BasePaneItem> {
    workspace: Workspace;
    type: PaneItemType<T>;
    /** Renders the view for one item. */
    children: (item: T) => JSX.Element;
}
/**
 * Renders views for every pane item of a given class, for as long as this
 * component is mounted.
 *
 * Items come from three places:
 *
 * - an opener that this component registers for URIs the class matches;
 * - items that already exist when this component mounts (e.g., ones that
 *   were deserialized at startup, before the package activated);
 * - items added to the workspace later by other means (e.g., copies made
 *   when a pane is split).
 */
export default function PaneItemHost<T extends BasePaneItem>(props: PaneItemHostProps<T>): JSX.Element;
export {};
