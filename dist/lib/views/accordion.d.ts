import { Component, JSX } from 'solid-js';
interface AccordionProps<TItemType = unknown> {
    leftTitle: string;
    rightTitle?: string;
    total: number;
    results: TItemType[];
    isLoading: boolean;
    loadingComponent: Component;
    moreComponent: Component;
    emptyComponent(...args: unknown[]): JSX.Element;
    reviewsButton: Component;
    onClickItem(item: unknown): Promise<object>;
    children(item: TItemType): JSX.Element;
}
export default function Accordion(rawProps: AccordionProps): JSX.Element;
export {};
