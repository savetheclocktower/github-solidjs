'use strict';

var web = require('../web-A_fTijwr.js');
var solid = require('../solid-z-Hc6QoT.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>`);
function ContextMenuInterceptorView(props) {
  let ref;
  const onWillShowContextMenu = event => {
    return props.onWillShowContextMenu(event);
  };
  solid.onMount(() => {
    if (!ref) return;
    ContextMenuInterceptor.onMount(ref, onWillShowContextMenu);
  });
  solid.onCleanup(() => {
    if (!ref) return;
    ContextMenuInterceptor.onCleanup(ref);
  });
  return (() => {
    var _el$ = _tmpl$();
    var _ref$ = ref;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : ref = _el$;
    web.insert(_el$, () => props.children);
    return _el$;
  })();
}
class ContextMenuInterceptor {
  static handle(event) {
    if (!(event.target instanceof Node)) return;
    for (let [element, callback] of this.registration) {
      if (element.contains(event.target)) {
        callback(event);
      }
    }
  }
  static dispose() {
    this.abortController?.abort();
    this.abortController && (this.abortController = null);
  }
  static onMount(ref, callback) {
    if (this.abortController) return;
    this.abortController = new AbortController();
    document.addEventListener('contextmenu', this.handler, {
      capture: true,
      signal: this.abortController.signal
    });
    this.registration.set(ref, callback);
  }
  static onCleanup(ref) {
    this.registration.delete(ref);
  }
}
ContextMenuInterceptor.abortController = null;
ContextMenuInterceptor.registration = new Map();
ContextMenuInterceptor.handler = ContextMenuInterceptor.handle.bind(ContextMenuInterceptor);
ContextMenuInterceptor.View = ContextMenuInterceptorView;

module.exports = ContextMenuInterceptor;
