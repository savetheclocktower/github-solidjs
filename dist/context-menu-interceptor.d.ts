export default ContextMenuInterceptor;
declare namespace ContextMenuInterceptor {
    export let registration: Map<any, any>;
    export let abortController: null;
    export function handle(event: any): void;
    export function dispose(): void;
    export function onMount(ref: any, callback: any): void;
    export function onCleanup(ref: any): void;
    export { ContextMenuInterceptorView as View };
}
declare function ContextMenuInterceptorView(props: any): import("solid-js").JSX.Element;
