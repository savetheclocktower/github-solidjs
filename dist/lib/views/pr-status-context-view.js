'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_models_buildStatus = require('../models/build-status.js');
require('../../index-Br9Te2i6.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-PrStatuses-list-item-details-link><a>Details`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li class=github-PrStatuses-list-item><span class=github-PrStatuses-list-item-icon></span><span class=github-PrStatuses-list-item-context><strong>`);
function BarePrStatusContextView(props) {
  const status = () => {
    return lib_models_buildStatus.buildStatusFromStatusContext({
      state: props.context.state
    });
  };
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.firstChild;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return status().icon;
      },
      get ["class"]() {
        return `github-PrStatuses--${status().classSuffix}`;
      }
    }));
    web.insert(_el$4, () => props.context.context);
    web.insert(_el$3, () => props.context.description, null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return !!props.context.targetUrl;
      },
      get children() {
        var _el$5 = _tmpl$(),
          _el$6 = _el$5.firstChild;
        solid.createRenderEffect(() => web.setAttribute(_el$6, "href", props.context.targetUrl));
        return _el$5;
      }
    }), null);
    return _el$;
  })();
}
// TODO: Container?

exports.BarePrStatusContextView = BarePrStatusContextView;
