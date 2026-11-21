'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
var tabGroup = require('../../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');
require('url');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../items/file-patch-pane-item.js');
require('../models/author.js');
require('../../index6.js');
require('../atom/atom-text-editor.js');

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
  const uri = lib_items_issueishDetailItem.default.buildURI({
    host,
    owner,
    repo,
    number: Number(number),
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
