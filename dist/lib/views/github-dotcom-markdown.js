'use strict';

var web = require('../../web.js');
var atom$1 = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
var lib_items_issueishTooltipItem = require('../items/issueish-tooltip-item.js');
var lib_items_userMentionTooltipItem = require('../items/user-mention-tooltip-item.js');
var lib_views_issueishLink = require('./issueish-link.js');
require('../../_commonjsHelpers.js');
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
require('../models/author.js');
require('../../index3.js');
require('../containers/issueish-tooltip-container.js');
require('../atom/octicon.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('../utils/console.js');
require('./query-error-view.js');
require('../atom-environment.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../queries/keys.js');
require('../containers/user-mention-tooltip-container.js');
require('electron');
require('../items/issueish-detail-item.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div tabindex=-1>`);
function GithubDotcomMarkdown(rawProps) {
  let props = solid.mergeProps({
    class: '',
    handleClickEvent: lib_views_issueishLink.handleClickEvent,
    openIssueishLinkInNewTab: lib_views_issueishLink.openIssueishLinkInNewTab,
    openLinkInBrowser: lib_views_issueishLink.openLinkInBrowser
  }, rawProps);
  let html = solid.createMemo(() => lib_helpers.renderMarkdown(props.markdown));
  let rootClassNames = () => index.classnames('github-DotComMarkdownHtml', 'native-key-bindings', props.class);
  let commandsSub;
  let clickSub;
  let tooltipSubs = new atom$1.CompositeDisposable();
  solid.onMount(() => {
    if (!refRoot) return;
    commandsSub?.dispose();
    commandsSub = atom.commands.add(refRoot, {
      'github:open-link-in-new-tab': openLinkInNewTab,
      'github:open-link-in-browser': openLinkInBrowser,
      'github:open-link-in-this-tab': openLinkInThisTab
    });
    refRoot.addEventListener('click', handleClick);
    clickSub = new atom$1.Disposable(() => refRoot.removeEventListener('click', handleClick));
    tooltipSubs?.dispose();
    tooltipSubs = new atom$1.CompositeDisposable();
    let mentionElements = Array.from(refRoot.querySelectorAll('.user-mention'));
    for (let node of mentionElements) {
      if (!(node instanceof HTMLElement)) continue;
      let item = new lib_items_userMentionTooltipItem(node.textContent);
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
    let issueElements = Array.from(refRoot.querySelectorAll('.issue-link'));
    for (let node of issueElements) {
      if (!(node instanceof HTMLElement)) continue;
      let href = node.getAttribute('href');
      if (!href) continue;
      let item = new lib_items_issueishTooltipItem(href);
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
  });
  solid.onCleanup(() => {
    commandsSub?.dispose();
    clickSub?.dispose();
    tooltipSubs?.dispose();
  });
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
  let refRoot;
  return (() => {
    var _el$ = _tmpl$();
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    solid.createRenderEffect(_p$ => {
      var _v$ = rootClassNames(),
        _v$2 = html();
      _v$ !== _p$.e && web.className(_el$, _p$.e = _v$);
      _v$2 !== _p$.t && (_el$.innerHTML = _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$;
  })();
}

exports.GithubDotcomMarkdown = GithubDotcomMarkdown;
