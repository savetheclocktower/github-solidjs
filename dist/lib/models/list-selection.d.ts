declare const COPY: unique symbol;
type ListSelectionOptions<TItem = unknown> = {
    _copy?: never;
    items?: TItem[];
    isItemSelectable?: (item: TItem) => boolean;
} | {
    _copy: typeof COPY;
    isItemSelectable: (item: TItem) => boolean;
    items: TItem[];
    selections: SelectionSpec[];
};
type ListSelectionOptionsOnCopy<TItem = unknown> = ListSelectionOptions<TItem> & {
    selections?: SelectionSpec[];
};
export type SelectionSpec = {
    head: number;
    tail: number;
    negate?: boolean;
};
export default class ListSelection<TItem extends unknown = unknown> {
    options: {
        isItemSelectable: (item: TItem) => boolean;
    };
    items: TItem[];
    selections: SelectionSpec[];
    constructor(options?: ListSelectionOptions<TItem>);
    copy(options?: ListSelectionOptionsOnCopy<TItem>): ListSelection<TItem>;
    isItemSelectable(item: TItem): boolean;
    setItems(items: TItem[]): ListSelection<TItem>;
    getItems(): TItem[];
    getLastItem(): TItem;
    selectFirstItem(preserveTail?: boolean): ListSelection<TItem>;
    selectLastItem(preserveTail?: boolean): ListSelection<TItem>;
    selectAllItems(): ListSelection<TItem>;
    selectNextItem(preserveTail?: boolean): ListSelection<TItem>;
    selectPreviousItem(preserveTail?: boolean): ListSelection<TItem>;
    selectItem(item: TItem, preserveTail?: boolean, addOrSubtract?: boolean): ListSelection<TItem>;
    addOrSubtractSelection(item: TItem): ListSelection<TItem>;
    coalesce(): ListSelection<TItem>;
    getSelectedItems(): Set<TItem>;
    getHeadItem(): TItem | null;
    getMostRecentSelectionStartIndex(): number;
    getTailIndex(): number | null;
}
export {};
