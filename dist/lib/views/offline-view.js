'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-Offline github-Message"><div class=github-Message-wrapper><h1 class=github-Message-title>Offline</h1><p class=github-Message-description>You don't seem to be connected to the Internet. When you're back online, we'll try again.</p><p class=github-Message-action><button class="github-Message-button btn">Retry`);
/**
 * Shown when a request fails because there's no network connection. Retries
 * automatically when the browser reports that it's back online.
 */
function OfflineView(props) {
  // Call through `props`, so a changed `retry` prop is the one that runs.
  const retry = () => void props.retry();
  solid.onMount(() => window.addEventListener('online', retry));
  solid.onCleanup(() => window.removeEventListener('online', retry));
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.nextSibling,
      _el$6 = _el$5.firstChild;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      "class": "github-Offline-logo",
      icon: "alignment-unalign"
    }), _el$3);
    _el$6.$$click = retry;
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = OfflineView;
