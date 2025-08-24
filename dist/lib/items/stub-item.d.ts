import { AbstractPaneItem } from 'atom';
/**
 * A class that exists to implement the pane item interface and to proxy to an
 * "actual" item that will be rendered later via the `PaneItem` view component.
 */
export default class StubItem {
    static emitter: any;
    static REGISTRY: Map<StubItem, StubItem>;
    static onDidChangeItems(callback: (items: StubItem[]) => unknown): any;
    /**
     * Returns true if the given object is a `StubItem`; false otherwise.
     *
     * Because of proxying, this is a more reliable method than using
     * `instanceof`.
     */
    static is(item: any): item is StubItem;
    static destroy(item: StubItem): void;
    static didChangeItems(): void;
    /**
     * Create a new `StubItem`.
     *
     * Always instantiate via `StubItem.create`; do not use `new StubItem`.
     */
    static create(name: string, props?: Record<string, unknown>, uri?: string): StubItem;
    emitter: any;
    subscriptions: any;
    /** The "real" item to which we're proxying. */
    realItem: AbstractPaneItem | null;
    name: string;
    props: Record<string, unknown>;
    uri: string;
    key: number;
    element: HTMLDivElement;
    realItemPromise: Promise<AbstractPaneItem | null>;
    resolveRealItemPromise: (item: AbstractPaneItem | null | PromiseLike<AbstractPaneItem | null>) => unknown;
    constructor(name: string, props?: Record<string, unknown>, uri?: string);
    /**
     * Set the "real" item meant to live in this slot.
     */
    setRealItem(item: AbstractPaneItem): void;
    getRealItemPromise(): Promise<AbstractPaneItem | null>;
    getRealItem(): AbstractPaneItem | null;
    _getStub(): StubItem;
    getURI(): string;
    getTitle(): {} | null;
    getIconName(): {} | null;
    onDidChangeTitle(cb: (newTitle: string) => unknown): any;
    onDidChangeIcon(cb: (newIcon: string) => unknown): any;
    getElement(): HTMLDivElement;
    onDidDestroy(cb: () => unknown): any;
    destroy(): void;
}
