import ListSelection from './list-selection';
declare const COPY: unique symbol;
type ArrayElement<T> = T extends readonly (infer U)[] ? U : never;
export type ObjectEntries<T> = {
    [K in keyof T]: [K, T[K]];
}[keyof T][];
type ObjectElementTypes<T> = T[keyof T] extends readonly (infer U)[] ? U : never;
type KeysBySelectionForMap<T> = T extends Map<infer K, infer V> ? Map<ListSelection<V>, K> : never;
type ObjectToMapFlattened<T> = Map<keyof T, ArrayElement<T[keyof T]>>;
type ObjectWithArrayValues = {
    [K: string]: any[];
};
type CompositeListSelectionOptions<TListSpec extends ObjectWithArrayValues> = {
    _copy?: never;
    idForItem: (item: ObjectElementTypes<TListSpec>) => string;
    listsByKey: ObjectEntries<TListSpec>;
} | {
    _copy: typeof COPY;
    keysBySelection: KeysBySelectionForMap<ObjectToMapFlattened<TListSpec>>;
    selections: ListSelection<ObjectElementTypes<TListSpec>>[];
    activeSelectionIndex: number;
    idForItem: (item: ObjectElementTypes<TListSpec>) => string;
    resolveNextUpdatePromise: () => void;
};
type CopyOptions<TListSpec extends ObjectWithArrayValues> = {
    activeSelectionIndex?: number;
    idForItem?: (item: ObjectElementTypes<TListSpec>) => string;
    resolveNextUpdatePromise?: () => void;
    keysBySelection?: KeysBySelectionForMap<ObjectToMapFlattened<TListSpec>>;
    selections?: ListSelection<ObjectElementTypes<TListSpec>>[];
};
export default class CompositeListSelection<TListSpec extends ObjectWithArrayValues> {
    keysBySelection: KeysBySelectionForMap<ObjectToMapFlattened<TListSpec>>;
    selections: ListSelection<ObjectElementTypes<TListSpec>>[];
    idForItem: (item: ObjectElementTypes<TListSpec>) => string;
    resolveNextUpdatePromise: () => void;
    activeSelectionIndex: number;
    constructor(options: CompositeListSelectionOptions<TListSpec>);
    copy(options?: CopyOptions<TListSpec>): CompositeListSelection<TListSpec>;
    updateLists(listsByKey: ObjectEntries<TListSpec>): CompositeListSelection<TListSpec>;
    updateActiveSelection(fn: (oldSelection: ListSelection<ObjectElementTypes<TListSpec>>) => ListSelection<ObjectElementTypes<TListSpec>>): CompositeListSelection<TListSpec>;
    getNextUpdatePromise(): Promise<void>;
    selectFirstNonEmptyList(): CompositeListSelection<TListSpec>;
    getActiveListKey(): keyof TListSpec | undefined;
    getSelectedItems(): Set<ObjectElementTypes<TListSpec>>;
    getHeadItem(): ObjectElementTypes<TListSpec> | null;
    getActiveSelection(): ListSelection<ObjectElementTypes<TListSpec>>;
    activateSelection(selection: ListSelection<ObjectElementTypes<TListSpec>>): CompositeListSelection<TListSpec>;
    activateNextSelection(): CompositeListSelection<TListSpec>;
    activatePreviousSelection(): CompositeListSelection<TListSpec>;
    activateLastSelection(): CompositeListSelection<TListSpec>;
    selectItem(item: ObjectElementTypes<TListSpec>, preserveTail?: boolean): CompositeListSelection<TListSpec>;
    addOrSubtractSelection(item: ObjectElementTypes<TListSpec>): CompositeListSelection<TListSpec>;
    selectAllItems(): CompositeListSelection<TListSpec>;
    selectFirstItem(preserveTail?: boolean): CompositeListSelection<TListSpec>;
    selectLastItem(preserveTail?: boolean): CompositeListSelection<TListSpec>;
    coalesce(): CompositeListSelection<TListSpec>;
    selectionForItem(item: ObjectElementTypes<TListSpec>): ListSelection<ObjectElementTypes<TListSpec>> | undefined;
    listKeyForItem(item: ObjectElementTypes<TListSpec>): keyof TListSpec | undefined;
    selectNextItem(preserveTail?: boolean): CompositeListSelection<TListSpec>;
    selectPreviousItem(preserveTail?: boolean): CompositeListSelection<TListSpec>;
    findItem(predicate: (item: ObjectElementTypes<TListSpec>, key: keyof TListSpec) => boolean): (ObjectElementTypes<TListSpec> & {}) | null;
}
export {};
