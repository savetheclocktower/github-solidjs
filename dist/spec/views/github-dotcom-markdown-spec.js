'use strict';

var solid = require('../../solid.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_githubDotcomMarkdown = require('../../lib/views/github-dotcom-markdown.js');
var lib_views_issueishLink = require('../../lib/views/issueish-link.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../helpers.js');
require('atom');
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
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/atom/commands.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../index3.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/graphql/index.js');
require('../../lib/queries/keys.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index5.js');

// Port changes: the original's telemetry tests (`reporterProxy.addEvent` on
// opening an issueish in a pane or browser) have no counterpart; the port
// doesn't record events. The Relay-context wrapper tests become plain
// `markdown`-prop tests.
const ISSUE_URL = 'https://github.com/aaa/bbb/issues/123';
describe('GithubDotcomMarkdown', () => {
  beforeEach(() => {
    spec_githubFakes.fakeGithub();
  });
  function render(props) {
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, solid.mergeProps(props));
      }
    }));
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      find
    };
  }
  function build(overrides = {}) {
    let props = {
      html: '<p>content</p>',
      switchToIssueish: async () => {},
      handleClickEvent: () => {},
      openIssueishLinkInNewTab: async () => ({}),
      openLinkInBrowser: () => {},
      ...overrides
    };
    return render(() => props);
  }
  function click(el, init = {}) {
    el.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ...init
    }));
  }
  it('embeds pre-rendered HTML into a div', () => {
    let {
      find
    } = build({
      html: '<pre class="yes">something</pre>'
    });
    spec_helpers.assert.include(find('.github-DotComMarkdownHtml').innerHTML, '<pre class="yes">something</pre>');
  });
  it('sanitizes pre-rendered HTML', () => {
    let {
      find
    } = build({
      html: '<img src=x onerror="window.pwned = true"><a href="javascript:alert(1)">a</a>'
    });
    spec_helpers.assert.isFalse(find('img').hasAttribute('onerror'));
    spec_helpers.assert.isFalse(/^javascript:/i.test(find('a')?.getAttribute('href') ?? ''));
  });
  it('intercepts click events on issueish links', () => {
    // Like the real handler, stop the click from reaching Pulsar's own link
    // handler, which would open the URL in a browser.
    let handleClickEventSpy = jasmine.createSpy('handleClickEvent').andCallFake(event => {
      event.preventDefault();
      event.stopPropagation();
    });
    let {
      find
    } = build({
      html: `
        <p>
          This text has
          <a class="issue-link" data-url="${ISSUE_URL}" href="${ISSUE_URL}">an issueish link</a>
          and
          <a class="other" href="#">a non-issueish link</a>
          and
          <a class="user-mention" href="#">a user mention</a>
          in it
        </p>
      `,
      handleClickEvent: handleClickEventSpy
    });
    click(find('a.issue-link'));
    spec_helpers.assert.strictEqual(handleClickEventSpy.callCount, 1);
    spec_helpers.assert.strictEqual(handleClickEventSpy.mostRecentCall.args[1], ISSUE_URL);
    // These links lack `data-url`, so the component lets the clicks through;
    // `href="#"` keeps them from navigating anywhere.
    click(find('a.other'));
    click(find('a.user-mention'));
    spec_helpers.assert.strictEqual(handleClickEventSpy.callCount, 1);
  });
  it('registers command handlers', () => {
    let newTab = jasmine.createSpy('openIssueishLinkInNewTab');
    let browser = jasmine.createSpy('openLinkInBrowser');
    let switchTo = jasmine.createSpy('switchToIssueish');
    let {
      find
    } = build({
      html: `<p><a data-url="${ISSUE_URL}" href="${ISSUE_URL}">#123</a></p>`,
      openIssueishLinkInNewTab: newTab,
      openLinkInBrowser: browser,
      switchToIssueish: switchTo
    });
    let link = find('a');
    atom.commands.dispatch(link, lib_packageConfig.commandName('open-link-in-new-tab'));
    spec_helpers.assert.strictEqual(newTab.mostRecentCall.args[0], ISSUE_URL);
    atom.commands.dispatch(link, lib_packageConfig.commandName('open-link-in-this-tab'));
    spec_helpers.assert.deepEqual(switchTo.mostRecentCall.args, ['aaa', 'bbb', 123]);
    atom.commands.dispatch(link, lib_packageConfig.commandName('open-link-in-browser'));
    spec_helpers.assert.deepEqual(browser.mostRecentCall.args, [ISSUE_URL]);
  });
  it('adds tooltips to user mentions and issueish links, and removes them on unmount', () => {
    let {
      find,
      unmount
    } = build({
      html: `
        <p>
          <a class="user-mention" href="https://github.com/someone">@someone</a>
          <a class="issue-link" data-url="${ISSUE_URL}" href="${ISSUE_URL}">#123</a>
        </p>
      `
    });
    let mention = find('.user-mention');
    let issue = find('.issue-link');
    spec_helpers.assert.strictEqual(atom.tooltips.findTooltips(mention).length, 1);
    spec_helpers.assert.strictEqual(atom.tooltips.findTooltips(issue).length, 1);
    unmount();
    spec_helpers.assert.strictEqual(atom.tooltips.findTooltips(mention).length, 0);
    spec_helpers.assert.strictEqual(atom.tooltips.findTooltips(issue).length, 0);
  });
  describe('opening issueish links', () => {
    let find;
    beforeEach(() => {
      ({
        find
      } = build({
        html: `<p><a class="issue-link" data-url="${ISSUE_URL}" href="${ISSUE_URL}">an issueish link</a></p>`,
        handleClickEvent: lib_views_issueishLink.handleClickEvent,
        openIssueishLinkInNewTab: lib_views_issueishLink.openIssueishLinkInNewTab,
        openLinkInBrowser: lib_views_issueishLink.openLinkInBrowser
      }));
    });
    it('opens the item in a pane, activating it unless a modifier is held', () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}));
      let link = find('a.issue-link');
      click(link);
      spec_helpers.assert.strictEqual(open.callCount, 1);
      spec_helpers.assert.deepEqual(open.mostRecentCall.args[1], {
        activateItem: true
      });
      click(link, {
        metaKey: true
      });
      spec_helpers.assert.strictEqual(open.callCount, 2);
      spec_helpers.assert.deepEqual(open.mostRecentCall.args[1], {
        activateItem: false
      });
      click(link, {
        ctrlKey: true
      });
      spec_helpers.assert.strictEqual(open.callCount, 3);
      spec_helpers.assert.deepEqual(open.mostRecentCall.args[1], {
        activateItem: false
      });
    });
    it('opens the item in the browser if shift is held', () => {
      let open = spyOn(atom.workspace, 'open');
      let openExternal = spyOn(atom, 'openExternal').andReturn(Promise.resolve());
      click(find('a.issue-link'), {
        shiftKey: true
      });
      spec_helpers.assert.deepEqual(openExternal.mostRecentCall.args, [ISSUE_URL]);
      spec_helpers.assert.isFalse(open.wasCalled);
    });
  });
  describe('the markdown prop', () => {
    function buildMarkdown(markdown) {
      return render(() => ({
        markdown: markdown(),
        switchToIssueish: async () => {}
      }));
    }
    it('renders markdown', () => {
      let {
        find
      } = buildMarkdown(() => '[link text](https://github.com)');
      let link = find('.github-DotComMarkdownHtml a');
      spec_helpers.assert.strictEqual(link.getAttribute('href'), 'https://github.com');
      spec_helpers.assert.strictEqual(link.textContent, 'link text');
    });
    it('rebuilds the DOM only when the rendered HTML changes', () => {
      let [markdown, setMarkdown] = solid.createSignal('# Zero');
      let {
        find
      } = buildMarkdown(markdown);
      let first = find('h1');
      spec_helpers.assert.strictEqual(first.textContent, 'Zero');
      // Different source, same HTML: the existing nodes (and their tooltips)
      // should survive.
      setMarkdown('#  Zero');
      spec_helpers.assert.strictEqual(find('h1'), first);
      setMarkdown('# One');
      spec_helpers.assert.notStrictEqual(find('h1'), first);
      spec_helpers.assert.strictEqual(find('h1').textContent, 'One');
    });
    it('sanitizes malicious markup', () => {
      let {
        find
      } = buildMarkdown(() => '<img src=x onerror=alert(1)>');
      let img = find('.github-DotComMarkdownHtml img');
      if (img) spec_helpers.assert.isFalse(img.hasAttribute('onerror'));
    });
    it('prefers directly provided HTML', () => {
      let {
        find
      } = render(() => ({
        markdown: '# From markdown',
        html: '<h1>As HTML</h1>',
        switchToIssueish: async () => {}
      }));
      spec_helpers.assert.strictEqual(find('h1').textContent, 'As HTML');
    });
  });
});
