'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
var lib_tabGroup = require('../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../atom/commands.js');
require('../atom-environment.js');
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
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class=github-DialogLabel>Issue or pull request URL:`);
const ISSUEISH_URL_REGEX = /^(?:https?:\/\/)?(github.com)\/([^/]+)\/([^/]+)\/(?:issues|pull)\/(\d+)/;
/** Opens the issue or pull request at `issueishURL` in a detail item. */
async function openIssueishItem(issueishURL, workdir, workspace) {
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
  const urlBuffer = new atom.TextBuffer();
  const acceptEnabled = lib_hooks_useModelValue.useModelValue(() => urlBuffer, buffer => !buffer.isEmpty(), (buffer, cb) => buffer.onDidChange(cb));
  const tabGroup = new lib_tabGroup();
  const accept = () => {
    const issueishURL = urlBuffer.getText();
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
    tabGroup: tabGroup,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get children() {
      var _el$ = _tmpl$();
        _el$.firstChild;
      web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
        tabGroup: tabGroup,
        autofocus: true,
        mini: true,
        "class": "github-OpenIssueish-url",
        buffer: urlBuffer
      }), null);
      return _el$;
    }
  });
}

exports.default = OpenIssueishDialog;
exports.openIssueishItem = openIssueishItem;
