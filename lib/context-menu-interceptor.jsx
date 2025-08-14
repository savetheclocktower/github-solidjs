import { onCleanup, onMount } from 'solid-js';

function ContextMenuInterceptorView (props) {
  let ref;

  const onWillShowContextMenu = (...args) => {
    return props.onWillShowContextMenu(...args);
  };

  onMount(() => {
    ContextMenuInterceptor.onMount(ref, onWillShowContextMenu);
  })

  onCleanup(() => ContextMenuInterceptor.onCleanup(ref));

  return (
    <div ref={ref}>{props.children()}</div>
  );
}

const ContextMenuInterceptor = {
  registration: new Map(),
  abortController: null,

  handle (event) {
    for (let [element, callback] of this.registration) {
      if (element.contains(event.target)) {
        callback(event);
      }
    }
  },

  dispose () {
    this.abortController?.abort();
    this.abortController &&= null;
  },

  onMount (ref, callback) {
    if (this.abortController) return;
    this.abortController ??= new AbortController();
    document.addEventListener('contextmenu', contextMenuHandler, {
      capture: true,
      signal: this.abortController.signal
    });
    this.registration.set(ref, callback);
  },

  onCleanup(ref) {
    this.registration.delete(ref);
  },

  View: ContextMenuInterceptorView
}

function contextMenuHandler(event) {
  ContextMenuInterceptor.handle(event);
}

export default ContextMenuInterceptor;
