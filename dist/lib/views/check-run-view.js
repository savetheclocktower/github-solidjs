'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_models_buildStatus = require('../models/build-status.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_views_githubDotcomMarkdown = require('./github-dotcom-markdown.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../graphql.web.js');
require('atom');
require('../atom/commands.js');
require('../atom-environment.js');
require('../../helpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../items/issueish-tooltip-item.js');
require('../../index3.js');
require('../containers/issueish-tooltip-container.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../queries/keys.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('./issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-PrStatuses-list-item-title>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<a class=github-PrStatuses-list-item-details-link>Details`),
  _tmpl$3 = /*#__PURE__*/web.template(`<li class="github-PrStatuses-list-item github-PrStatuses-list-item--checkRun"><span class=github-PrStatuses-list-item-icon></span><a class=github-PrStatuses--list-item-name></a><div class=github-PrStatuses-list-item-context>`);
const CHECK_RUN_VIEW_CHECK_RUN = lib_graphql_index.graphql(`
  fragment checkRunView_checkRun on CheckRun {
    name
    status
    conclusion
    title
    summary
    permalink
    detailsUrl
  }
`);
function CheckRunView(props) {
  let checkRun = () => lib_graphql_index.readFragment(CHECK_RUN_VIEW_CHECK_RUN, props.checkRun);
  let sb = () => lib_models_buildStatus.buildStatusFromCheckResult(checkRun());
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return sb().icon;
      },
      get ["class"]() {
        return `github-PrStatuses--${sb().classSuffix}`;
      }
    }));
    web.insert(_el$3, () => checkRun().name);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return checkRun().title;
      },
      get children() {
        var _el$5 = _tmpl$();
        web.insert(_el$5, () => checkRun().title);
        return _el$5;
      }
    }), null);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return checkRun().summary;
      },
      get children() {
        return solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
          "class": "github-PrStatuses-list-item-summary",
          get switchToIssueish() {
            return props.switchToIssueish;
          },
          get markdown() {
            return checkRun().summary ?? '';
          }
        });
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return checkRun().detailsUrl;
      },
      get children() {
        var _el$6 = _tmpl$2();
        solid.createRenderEffect(() => web.setAttribute(_el$6, "href", checkRun().detailsUrl));
        return _el$6;
      }
    }), null);
    solid.createRenderEffect(() => web.setAttribute(_el$3, "href", checkRun().permalink));
    return _el$;
  })();
}

exports.CHECK_RUN_VIEW_CHECK_RUN = CHECK_RUN_VIEW_CHECK_RUN;
exports.default = CheckRunView;
