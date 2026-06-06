'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_models_buildStatus = require('../models/build-status.js');
var lib_graphql_index = require('../graphql/index.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../../graphql.web.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-PrStatuses-list-item-details-link><a>Details`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li class=github-PrStatuses-list-item><span class=github-PrStatuses-list-item-icon></span><span class=github-PrStatuses-list-item-context><strong>`);
// context: PropTypes.shape({
//   context: PropTypes.string.isRequired,
//   description: PropTypes.string,
//   state: PropTypes.string.isRequired,
//   targetUrl: PropTypes.string,
// }).isRequired,
const PR_STATUS_CONTEXT_VIEW_CONTEXT = lib_graphql_index.graphql(`
  fragment prStatusContextView_context on StatusContext {
    context
    description
    state
    targetUrl
  }
`);
function PullRequestStatusContextView(props) {
  const context = () => lib_graphql_index.readFragment(PR_STATUS_CONTEXT_VIEW_CONTEXT, props.context);
  const status = () => {
    return lib_models_buildStatus.buildStatusFromStatusContext({
      state: context().state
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
    web.insert(_el$4, () => context().context);
    web.insert(_el$3, () => context().description, null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return !!context().targetUrl;
      },
      get children() {
        var _el$5 = _tmpl$(),
          _el$6 = _el$5.firstChild;
        solid.createRenderEffect(() => web.setAttribute(_el$6, "href", context().targetUrl));
        return _el$5;
      }
    }), null);
    return _el$;
  })();
}
// TODO: Container?

exports.PR_STATUS_CONTEXT_VIEW_CONTEXT = PR_STATUS_CONTEXT_VIEW_CONTEXT;
exports.PullRequestStatusContextView = PullRequestStatusContextView;
