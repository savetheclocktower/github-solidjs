import { Dock, Workspace } from 'atom';
/**
 * Tracks one of the package's dock items (the Git or GitHub tab) by URI:
 * whether it's rendered, visible, or focused, and revealing, hiding, or
 * focusing it.
 */
export declare class TabTracker {
    getWorkspace: () => Workspace;
    uri: string;
    name: string;
    constructor(name: string, { getWorkspace, uri }: {
        getWorkspace: () => Workspace;
        uri: string;
    });
    toggle(): Promise<void>;
    toggleFocus(): Promise<void>;
    ensureVisible(): Promise<boolean>;
    ensureRendered(): Promise<import("atom").PaneItem>;
    reveal(): Promise<import("atom").PaneItem>;
    hide(): boolean;
    focus(): void;
    getItem(): import("atom").PaneItem | null;
    /** The tracked item, if it exists. Both dock items are `BasePaneItem`s. */
    getComponent(): any;
    getDOMElement(): any;
    isRendered(): boolean;
    isVisible(): boolean;
    hasFocus(): any;
}
export declare function isDock(item: any): item is Dock;
