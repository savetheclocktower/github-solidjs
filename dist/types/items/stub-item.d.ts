export = StubItem;
declare class StubItem {
    static create(name: any, props: any, uri?: string): {
        _getStub: () => StubItem;
        getElement: () => HTMLDivElement;
        destroy: any;
    };
    constructor(name: any, props?: {}, uri?: string);
    emitter: any;
    subscriptions: any;
    realItem: any;
    element: HTMLDivElement;
    name: any;
    props: {};
    uri: string;
    key: number;
    realItemPromise: Promise<any>;
    resolveRealItemPromise: (value: any) => void;
    setRealItem(item: any): void;
    getRealItemPromise(): Promise<any>;
    getRealItem(): any;
    getURI(): string;
    getTitle(): any;
    getIconName(): any;
    onDidChangeTitle(cb: any): any;
    onDidChangeIcon(cb: any): any;
    getElement(): HTMLDivElement;
    onDidDestroy(cb: any): any;
    destroy(): void;
}
