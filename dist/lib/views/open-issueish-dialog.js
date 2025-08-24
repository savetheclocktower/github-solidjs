'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var atom = require('atom');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
var tabGroup = require('../../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../worker-manager.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../_commonjsHelpers.js');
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
require('url');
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
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class=github-DialogLabel>Issue or pull request URL:`);
const ISSUEISH_URL_REGEX = /^(?:https?:\/\/)?(github.com)\/([^/]+)\/([^/]+)\/(?:issues|pull)\/(\d+)/;
async function openIssueishItem(issueishURL, {
  workspace,
  workdir
}) {
  const matches = ISSUEISH_URL_REGEX.exec(issueishURL);
  if (!matches) {
    throw new Error('Not a valid issue or pull request URL');
  }
  const [_, host, owner, repo, number] = matches;
  const uri = lib_items_issueishDetailItem.buildURI({
    host,
    owner,
    repo,
    number,
    workdir
  });
  const item = await workspace.open(uri, {
    searchAllPanes: true
  });
  return item;
}
function OpenIssueishDialog(rawProps) {
  const props = solid.mergeProps({
    inProgress: false
  }, rawProps);
  const [acceptEnabled, setAcceptEnabled] = solid.createSignal(false);
  const url = new atom.TextBuffer();
  const didChangeUrl = () => {
    const enabled = !url.isEmpty();
    if (acceptEnabled() !== enabled) {
      setAcceptEnabled(enabled);
    }
  };
  const sub = url.onDidChange(didChangeUrl);
  solid.onCleanup(() => sub?.dispose());
  const tabGroup$1 = new tabGroup.TabGroup();
  const accept = () => {
    const issueishURL = url.getText();
    if (issueishURL.length === 0) {
      return Promise.resolve();
    }
    return props.request.accept(issueishURL);
  };
  return solid.createComponent(lib_views_dialogView, {
    get acceptEnabled() {
      return acceptEnabled();
    },
    acceptClassName: "icon icon-git-pull-request",
    acceptText: "Open Issue or Pull Request",
    accept: accept,
    get cancel() {
      return props.request.cancel;
    },
    tabGroup: tabGroup$1,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get children() {
      var _el$ = _tmpl$();
        _el$.firstChild;
      web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
        tabGroup: tabGroup$1,
        get commands() {
          return props.commands;
        },
        autofocus: true,
        mini: true,
        "class": "github-OpenIssueish-url",
        buffer: url
      }), null);
      return _el$;
    }
  });
}

exports.default = OpenIssueishDialog;
exports.openIssueishItem = openIssueishItem;
