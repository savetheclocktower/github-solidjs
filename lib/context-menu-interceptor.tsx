import { JSX, onCleanup, onMount } from 'solid-js';

interface ContextMenuInterceptorViewProps {
  children: JSX.Element;
  onWillShowContextMenu(event: Event): unknown;
}

function ContextMenuInterceptorView(props: ContextMenuInterceptorViewProps) {
  let ref: HTMLDivElement | undefined;

  const onWillShowContextMenu = (event: Event) => {
    return props.onWillShowContextMenu(event);
  };

  onMount(() => {
    if (!ref) return;
    ContextMenuInterceptor.onMount(ref, onWillShowContextMenu);
  });

  onCleanup(() => {
    if (!ref) return;
    ContextMenuInterceptor.onCleanup(ref);
  });

  return <div ref={ref}>{props.children}</div>;
}

class ContextMenuInterceptor {
  static abortController: AbortController | null = null;
  static registration = new Map<HTMLElement, (event: Event) => unknown>();

  static handle(event: Event) {
    if (!(event.target instanceof Node)) return;
    for (let [element, callback] of this.registration) {
      if (element.contains(event.target)) {
        callback(event);
      }
    }
  }

  static handler = ContextMenuInterceptor.handle.bind(ContextMenuInterceptor);

  static dispose() {
    this.abortController?.abort();
    this.abortController &&= null;
  }

  static onMount(ref: HTMLElement, callback: (event: Event) => unknown) {
    if (this.abortController) return;
    this.abortController = new AbortController();
    document.addEventListener('contextmenu', this.handler, {
      capture: true,
      signal: this.abortController.signal
    });
    this.registration.set(ref, callback);
  }

  static onCleanup(ref: HTMLElement) {
    this.registration.delete(ref);
  }

  static View = ContextMenuInterceptorView;
}

export default ContextMenuInterceptor;
