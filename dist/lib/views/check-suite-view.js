'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_models_buildStatus = require('../models/build-status.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_views_checkRunView = require('./check-run-view.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../graphql.web.js');
require('./github-dotcom-markdown.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-PrStatuses-list-item-context><strong>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li class=github-PrStatuses-list-item><span class=github-PrStatuses-list-item-icon>`);
// import BuildStatus from '../models/build-status';
// RELAY
// checkSuite: {
//   app?: {
//     name: string
//   },
//   status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'REQUESTED'
//   conclusion: 'ACTION_REQUIRED' | 'TIMED_OUT' | 'CANCELLED' | 'FAILURE', 'SUCCESS' | 'NEUTRAL'
// },
// checkRuns: Array<{
//   id: string
// }>
// ACTIONS
// switchToIssueish: function
const CHECK_SUITE_VIEW_CHECK_SUITE = lib_graphql_index.graphql(`
  fragment checkSuiteView_checkSuite on CheckSuite {
    app {
      name
    }
    status
    conclusion
  }
`);
function CheckSuiteView(props) {
  const checkSuite = () => lib_graphql_index.readFragment(CHECK_SUITE_VIEW_CHECK_SUITE, props.checkSuite);
  const sb = () => lib_models_buildStatus.buildStatusFromCheckResult(checkSuite());
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return sb().icon;
      },
      get ["class"]() {
        return `github-PrStatuses--${sb().classSuffix}`;
      }
    }));
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return checkSuite().app;
      },
      get children() {
        var _el$3 = _tmpl$(),
          _el$4 = _el$3.firstChild;
        web.insert(_el$4, () => checkSuite().app.name);
        return _el$3;
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return props.checkRuns;
      },
      children: run => {
        return solid.createComponent(lib_views_checkRunView.default, {
          checkRun: run,
          get switchToIssueish() {
            return props.switchToIssueish;
          }
        });
      }
    }), null);
    return _el$;
  })();
}
// TODO: Wire it up to the graphql query below:
// graphql`
//     fragment checkSuiteView_checkSuite on CheckSuite {
//       app {
//         name
//       }
//       status
//       conclusion
//     }
//   `,

exports.CHECK_SUITE_VIEW_CHECK_SUITE = CHECK_SUITE_VIEW_CHECK_SUITE;
exports.default = CheckSuiteView;
