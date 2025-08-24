'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_views_githubDotcomMarkdown = require('./github-dotcom-markdown.js');
var lib_models_buildStatus = require('../models/build-status.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('url');
require('electron');
require('../items/issueish-detail-item.js');
require('../../worker-manager.js');
require('atom');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('../../index2.js');
require('./loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('./git-timings-view.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-PrStatuses-list-item-title>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<a class=github-PrStatuses-list-item-details-link>Details`),
  _tmpl$3 = /*#__PURE__*/web.template(`<li class="github-PrStatuses-list-item github-PrStatuses-list-item--checkRun"><span class=github-PrStatuses-list-item-icon></span><a class=github-PrStatuses--list-item-name></a><div class=github-PrStatuses-list-item-context>`);
function BareCheckRunView(props) {
  const {
    icon,
    classSuffix
  } = lib_models_buildStatus.buildStatusFromCheckResult(props.checkRun);
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      icon: icon,
      "class": `github-PrStatuses--${classSuffix}`
    }));
    web.insert(_el$3, () => props.checkRun.name);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return props.checkRun.title;
      },
      get children() {
        var _el$5 = _tmpl$();
        web.insert(_el$5, () => props.checkRun.title);
        return _el$5;
      }
    }), null);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return props.checkRun.summary;
      },
      get children() {
        return solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
          "class": "github-PrStatuses-list-item-summary",
          get switchToIssueish() {
            return props.switchToIssueish;
          },
          get markdown() {
            return props.checkRun.summary;
          }
        });
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.checkRun.detailsUrl;
      },
      get children() {
        var _el$6 = _tmpl$2();
        solid.createRenderEffect(() => web.setAttribute(_el$6, "href", props.checkRun.detailsUrl));
        return _el$6;
      }
    }), null);
    solid.createRenderEffect(() => web.setAttribute(_el$3, "href", props.checkRun.permalink));
    return _el$;
  })();
}

module.exports = BareCheckRunView;
