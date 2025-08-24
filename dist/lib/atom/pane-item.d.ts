import { Emitter } from 'event-kit';
import { JSX } from 'solid-js';
import { CompositeDisposable, TextEditor, Workspace } from 'atom';
import URIPattern, { MinimalURIMatch } from './uri-pattern';
import StubItem from '../items/stub-item';
export type AbstractPaneItem = OpenItem & {
    [key: string]: any;
};
declare class Holder<T extends Record<string | symbol, unknown> = Record<string | symbol, unknown>> {
    resolver: ((value: T) => void) | null;
    promise: Promise<T> | null;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    value: T | null;
    constructor(value?: T | null);
    onDidChangeValue(callback: (newValue: T | null) => unknown): import("event-kit").Disposable;
    set(newValue: T | null): void;
    get(): T | null;
    getPromise(): Promise<T>;
}
type OpenItemDidChangeNodeEvent = {
    item: OpenItem;
    node: HTMLElement;
};
/**
 * A subtree rendered through a portal onto a detached DOM node for use as the
 * root of a `PaneItem`.
 */
export declare class OpenItem {
    static nextId: number;
    static NODES_FOR_ITEMS: Map<OpenItem, HTMLElement>;
    static emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    static setNodeForItem(item: any, node: any): Map<OpenItem, HTMLElement>;
    static onDidChangeNodeForItem(callback: (event: OpenItemDidChangeNodeEvent) => unknown): import("event-kit").Disposable;
    static getNodeForItem(item: any): HTMLElement | undefined;
    static didChangePaneItems(): void;
    static onDidChangePaneItems(callback: (openItems: OpenItem[]) => unknown): import("event-kit").Disposable;
    handle: Holder<Record<string | symbol, unknown>>;
    paneItem: AbstractPaneItem | null;
    isOpenItem: boolean;
    isDestroyed: boolean;
    embeddedEditor?: TextEditor;
    id: number;
    emitter: Emitter;
    element: HTMLElement;
    subscriptions: CompositeDisposable;
    match: MinimalURIMatch;
    title?: string | ((item: OpenItem) => string);
    serializer?: () => Record<string, unknown>;
    stubItem: StubItem | null;
    stubProps: StubItem['props'];
    constructor(match: MinimalURIMatch, element?: HTMLElement | null, stub?: StubItem | null);
    registerCommands(commandRegistry: any, commands: any): any;
    hydrateStub(extra?: {}): void;
    getPaneItem(): AbstractPaneItem | null;
    setPaneItem(item: AbstractPaneItem): void;
    onDidChangePaneItem(callback: (item: AbstractPaneItem) => unknown): import("event-kit").Disposable;
    setOverrides(rawOverrides: any): void;
    getStubProps(): {
        title: any;
        iconName: any;
    };
    create(extra?: {}): OpenItem;
    getElement(): HTMLElement;
    setElement(node: any): void;
    onDidChangeNode(callback: any): import("event-kit").Disposable;
    destroy(): void;
    getURI(): string | undefined;
    getTitle(): string | undefined;
    setTitle(newTitle: any): void;
    onDidChangeTitle(callback: any): import("event-kit").Disposable;
    addClassName(className: any): void;
    getKey(): number;
    onFocus(): void;
    setSerialize(serializer: any): void;
}
type PaneItemOverrides = Record<string | symbol, unknown>;
interface PaneItemContextValue {
    /**
     * The base {@link OpenItem} that spawned a given pane item.
     */
    openItem: OpenItem;
    /**
     * The augmented pane item that inherits most of its members from `OpenItem`.
     */
    item: AbstractPaneItem | null;
    /**
     * Any URL params that were present in the pane's URI.
     * @type {[type]}
     */
    params: Record<string, string>;
    /**
     * Any overrides that were known at build time.
     */
    initialOverrides: PaneItemOverrides | (() => PaneItemOverrides) | undefined;
}
export declare const PaneItemContext: import("solid-js").Context<PaneItemContextValue | undefined>;
interface PaneItemProps {
    /**
     * The {@link Workspace}; will typically be `atom.workspace`.
     */
    workspace: Workspace;
    /**
     * Any content to render within each pane item that responds to the given
     * URI.
     */
    children: JSX.Element;
    /** Any extra class names to add to the root element of the pane item. */
    class?: string;
    /**
     * The URI pattern that indicates which URIs this `PaneItem` should respond
     * to.
     */
    uriPattern: URIPattern | string;
    /**
     * Any overrides that are known at build time or creation time. These will be
     * mixed into the returned `PaneItem` via `Proxy`.
     */
    overrides?: PaneItemOverrides | ((item: OpenItem) => PaneItemOverrides);
}
/**
 * Registers an opener with the current Atom workspace as long as this
 * component is mounted. The opener will trigger on URIs that match a specified
 * pattern and render a subtree returned by a render prop.
 *
 * The render prop can receive three arguments:
 *
 * * ref: A SolidJS ref. If used as the target for a ref, the referenced
 *   component will be used as the "item" of the pane item - its `getTitle()`,
 *   `getIconName()`, and other methods will be used by the pane.
 * * params: An object containing the named parameters captured by the URI
 *   pattern.
 * * uri: The exact, matched URI used to launch this item.
 *
 * render() {
 *   return (
 *     <PaneItem workspace={props.workspace} uriPattern='atomx-github-solidjs://host/{id}'>
 *       {(ref, params) => (
 *         <ItemComponent ref={ref} id={params.id} />
 *       )}
 *     </PaneItem>
 *   );
 * }
 */
export default function PaneItem(props: PaneItemProps): JSX.Element;
/**
 * A hook that allows any component within a `PaneItem` to override the
 * interface exposed by the pane item.
 *
 * Acts like {@link createEffect}, returning a getter/setter tuple. If you need
 * to change the interface after creation, invoke the setter; the proxied pane
 * item will be updated to reflect the newly injected object.
 */
export declare function useOverridePaneItem(initialOverrides: any): import("solid-js").Signal<Record<string, unknown>>;
export declare function usePaneItemTitle(_paneItem: any): void;
export {};
