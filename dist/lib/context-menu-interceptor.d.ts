import { JSX } from 'solid-js';
interface ContextMenuInterceptorViewProps {
    children: JSX.Element;
    onWillShowContextMenu(event: Event): unknown;
}
declare function ContextMenuInterceptorView(props: ContextMenuInterceptorViewProps): JSX.Element;
declare class ContextMenuInterceptor {
    static abortController: AbortController | null;
    static registration: Map<HTMLElement, (event: Event) => unknown>;
    static handle(event: Event): void;
    static handler: typeof ContextMenuInterceptor.handle;
    static dispose(): void;
    static onMount(ref: HTMLElement, callback: (event: Event) => unknown): void;
    static onCleanup(ref: HTMLElement): void;
    static View: typeof ContextMenuInterceptorView;
}
export default ContextMenuInterceptor;
