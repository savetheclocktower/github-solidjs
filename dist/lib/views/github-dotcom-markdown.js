'use strict';

var web = require('../../web.js');
var atom$1 = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_helpers = require('../../helpers.js');
var lib_items_issueishTooltipItem = require('../items/issueish-tooltip-item.js');
var lib_items_userMentionTooltipItem = require('../items/user-mention-tooltip-item.js');
var lib_packageConfig = require('../package-config.js');
var lib_views_issueishLink = require('./issueish-link.js');
require('../../_commonjsHelpers.js');
require('../atom-environment.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../models/author.js');
require('../../index3.js');
require('../containers/issueish-tooltip-container.js');
require('../atom/octicon.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../../console.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('./offline-view.js');
require('../queries/keys.js');
require('../items/issueish-detail-item.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div tabindex=-1>`);
function GithubDotcomMarkdown(rawProps) {
  let props = solid.mergeProps({
    class: '',
    handleClickEvent: lib_views_issueishLink.handleClickEvent,
    openIssueishLinkInNewTab: lib_views_issueishLink.openIssueishLinkInNewTab,
    openLinkInBrowser: lib_views_issueishLink.openLinkInBrowser
  }, rawProps);
  // Both sources are untrusted: GitHub's HTML, and Markdown that may contain
  // raw HTML. `sanitizeHTML` handles both.
  let html = solid.createMemo(() => {
    return props.html !== undefined ? props.html : lib_helpers.renderMarkdown(props.markdown);
  });
  let rootClassNames = () => index.cx('github-DotComMarkdownHtml', 'native-key-bindings', props.class);
  const handleClick = event => {
    if (!lib_helpers.eventHasElementTarget(event)) return;
    if (event.target.dataset.url) {
      return props.handleClickEvent?.(event, event.target.dataset.url);
    } else {
      return null;
    }
  };
  const openLinkInNewTab = event => {
    if (!lib_helpers.eventHasElementTarget(event) || !event.target.dataset.url) {
      throw new Error('Impossible');
    }
    return props.openIssueishLinkInNewTab?.(event.target.dataset.url, {});
  };
  const openLinkInThisTab = event => {
    if (!lib_helpers.eventHasElementTarget(event)) return;
    if (!event.target.dataset.url) return;
    const {
      repoOwner,
      repoName,
      issueishNumber
    } = lib_views_issueishLink.getDataFromGithubUrl(event.target.dataset.url);
    props.switchToIssueish(repoOwner, repoName, issueishNumber);
  };
  const openLinkInBrowser = event => {
    if (!(event.target instanceof HTMLElement)) return;
    let url = event.target.getAttribute('href');
    if (!url) return;
    return props.openLinkInBrowser?.(url);
  };
  let [root, setRoot] = solid.createSignal();
  let owner = solid.getOwner();
  solid.createEffect(() => {
    let el = root();
    if (!el) return;
    el.replaceChildren(lib_helpers.sanitizeHTML(html()));
    let tooltipSubs = new atom$1.CompositeDisposable();
    let mentionElements = Array.from(el.querySelectorAll('.user-mention'));
    for (let node of mentionElements) {
      if (!(node instanceof HTMLElement)) continue;
      let item = new lib_items_userMentionTooltipItem.default(node.textContent, owner);
      tooltipSubs.add(atom.tooltips.add(node, {
        trigger: 'hover',
        delay: {
          show: 0,
          hide: 0
        },
        class: 'github-Popover',
        item
      }));
      tooltipSubs.add(new atom$1.Disposable(() => item.destroy()));
    }
    let issueElements = Array.from(el.querySelectorAll('.issue-link'));
    for (let node of issueElements) {
      if (!(node instanceof HTMLElement)) continue;
      let href = node.getAttribute('href');
      if (!href) continue;
      let item = new lib_items_issueishTooltipItem(href, owner);
      tooltipSubs.add(atom.tooltips.add(node, {
        trigger: 'hover',
        delay: {
          show: 0,
          hide: 0
        },
        class: 'github-Popover',
        item
      }));
      tooltipSubs.add(new atom$1.Disposable(() => item.destroy()));
    }
    solid.onCleanup(() => tooltipSubs.dispose());
  });
  return [(() => {
    var _el$ = _tmpl$();
    _el$.addEventListener("click", handleClick);
    var _ref$ = setRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : setRoot = _el$;
    solid.createRenderEffect(() => web.className(_el$, rootClassNames()));
    return _el$;
  })(), solid.createComponent(lib_atom_commands.default, {
    get target() {
      return root();
    },
    get children() {
      return [solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('open-link-in-new-tab');
        },
        callback: openLinkInNewTab
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('open-link-in-browser');
        },
        callback: openLinkInBrowser
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('open-link-in-this-tab');
        },
        callback: openLinkInThisTab
      })];
    }
  })];
}

exports.GithubDotcomMarkdown = GithubDotcomMarkdown;
