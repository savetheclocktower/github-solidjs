export default function useFocusManagement(debugName: any, refNode: any, states: any): void;
export function getFocusManagerForElement(element: any): FocusManager | undefined;
export class FocusManager {
    /** @type {WeakMap<HTMLElement, FocusManager>} */
    static MANAGERS_FOR_ELEMENTS: WeakMap<HTMLElement, FocusManager>;
    static register(instance: any): void;
    static retrieve(element: any): FocusManager | undefined;
    /**
     * @param {HTMLElement} root
     */
    constructor(root: HTMLElement, { firstFocus, lastFocus, defaultFocus }?: {
        firstFocus?: undefined;
        lastFocus?: undefined;
        defaultFocus?: undefined;
    });
    /** @type {Record<string, symbol>} */
    states: Record<string, symbol>;
    /** @type {symbol | null} */
    defaultFocus: symbol | null;
    root: null;
    /**
     * @param {Record<string, function(): unknown>} overrides  [description]
     */
    setOverrides(overrides: Record<string, () => unknown>): void;
    overrides: Record<string, () => unknown> | undefined;
    hasOverride(name: any): boolean;
    applyOverride(name: any, ...args: any[]): unknown;
    /**
     * @param {HTMLElement} element
     * @returns {symbol | false}
     */
    getFocus(element: HTMLElement): symbol | false;
    /**
     * @param {symbol} focus
     * @returns {HTMLElement | false}
     */
    setFocus(focus: symbol): HTMLElement | false;
    /**
     * @param {symbol} symbol
     * @returns {Promise<symbol | false>}
     */
    advanceFocusFrom(symbol: symbol): Promise<symbol | false>;
    /**
     * @param {symbol} symbol
     * @returns {Promise<symbol | false>}
     */
    retreatFocusFrom(symbol: symbol): Promise<symbol | false>;
}
