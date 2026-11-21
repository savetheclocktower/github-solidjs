'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var electron = require('electron');
var solid = require('../../solid.js');
var url = require('url');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');

var _tmpl$ = /*#__PURE__*/web.template(`<a>`);
function IssueishLink(props) {
  const handleClick = event => handleClickEvent(event, props.url);
  const [_, rest] = solid.splitProps(props, ['url', 'children']);
  return (() => {
    var _el$ = _tmpl$();
    web.spread(_el$, solid.mergeProps(rest, {
      "onClick": handleClick
    }), false, true);
    web.insert(_el$, () => props.children);
    return _el$;
  })();
}
function handleClickEvent(event, url) {
  event.preventDefault();
  event.stopPropagation();
  if (!event.shiftKey) {
    return openIssueishLinkInNewTab(url, {
      activate: !(event.metaKey || event.ctrlKey)
    });
  } else {
    // Open in browser if shift key held
    return openLinkInBrowser(url);
  }
}
// eslint-disable-next-line no-shadow
function openIssueishLinkInNewTab(url, options = {}) {
  const uri = getAtomUriForGithubUrl(url);
  if (uri) {
    return openInNewTab(uri, options);
  } else {
    return null;
  }
}
function openInNewTab(uri, {
  activate = true
} = {}) {
  return atom.workspace.open(uri, {
    activateItem: activate
  });
}
async function openLinkInBrowser(uri) {
  await electron.shell.openExternal(uri);
}
function getAtomUriForGithubUrl(githubUrl) {
  return getUriForData(getDataFromGithubUrl(githubUrl));
}
function getDataFromGithubUrl(githubUrl) {
  const {
    hostname,
    pathname
  } = url.parse(githubUrl);
  if (!pathname) throw new Error('Invalid URL');
  const [repoOwner, repoName, type, issueishNumber] = pathname.split('/').filter(s => s);
  return {
    hostname,
    repoOwner,
    repoName,
    type,
    issueishNumber: parseInt(issueishNumber, 10)
  };
}
function getUriForData({
  hostname,
  repoOwner,
  repoName,
  type,
  issueishNumber
}) {
  if (hostname !== 'github.com' || !['pull', 'issues'].includes(type) || !issueishNumber || isNaN(issueishNumber)) {
    return null;
  } else {
    return lib_items_issueishDetailItem.default.buildURI({
      host: 'github.com',
      owner: repoOwner,
      repo: repoName,
      number: issueishNumber
    });
  }
}

exports.default = IssueishLink;
exports.getDataFromGithubUrl = getDataFromGithubUrl;
exports.handleClickEvent = handleClickEvent;
exports.openIssueishLinkInNewTab = openIssueishLinkInNewTab;
exports.openLinkInBrowser = openLinkInBrowser;
