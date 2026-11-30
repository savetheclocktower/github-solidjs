import { ComponentProps, createSignal } from 'solid-js';

import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import { commandName } from '../../lib/package-config';
import { GithubDotcomMarkdown } from '../../lib/views/github-dotcom-markdown';
import {
  handleClickEvent,
  openIssueishLinkInNewTab,
  openLinkInBrowser
} from '../../lib/views/issueish-link';

import { fakeGithub } from '../github-fakes';
import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GithubDotcomMarkdown>;

// Port changes: the original's telemetry tests (`reporterProxy.addEvent` on
// opening an issueish in a pane or browser) have no counterpart; the port
// doesn't record events. The Relay-context wrapper tests become plain
// `markdown`-prop tests.

const ISSUE_URL = 'https://github.com/aaa/bbb/issues/123';

describe('GithubDotcomMarkdown', () => {
  beforeEach(() => {
    fakeGithub();
  });

  function render(props: () => Props) {
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <GithubDotcomMarkdown {...props()} />
      </GithubClientProvider>
    ));
    let find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      result.container.querySelector<T>(selector);
    return { ...result, find };
  }

  function build(overrides: Record<string, unknown> = {}) {
    let props = {
      html: '<p>content</p>',
      switchToIssueish: async () => {},
      handleClickEvent: () => {},
      openIssueishLinkInNewTab: async () => ({}),
      openLinkInBrowser: () => {},
      ...overrides
    } as Props;
    return render(() => props);
  }

  function click(el: Element, init: MouseEventInit = {}) {
    el.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, ...init })
    );
  }

  it('embeds pre-rendered HTML into a div', () => {
    let { find } = build({ html: '<pre class="yes">something</pre>' });
    assert.include(
      find('.github-DotComMarkdownHtml')!.innerHTML,
      '<pre class="yes">something</pre>'
    );
  });

  it('sanitizes pre-rendered HTML', () => {
    let { find } = build({
      html: '<img src=x onerror="window.pwned = true"><a href="javascript:alert(1)">a</a>'
    });
    assert.isFalse(find('img')!.hasAttribute('onerror'));
    assert.isFalse(/^javascript:/i.test(find('a')?.getAttribute('href') ?? ''));
  });

  it('intercepts click events on issueish links', () => {
    // Like the real handler, stop the click from reaching Pulsar's own link
    // handler, which would open the URL in a browser.
    let handleClickEventSpy = jasmine
      .createSpy('handleClickEvent')
      .andCallFake((event: MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
      });
    let { find } = build({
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

    click(find('a.issue-link')!);
    assert.strictEqual(handleClickEventSpy.callCount, 1);
    assert.strictEqual(handleClickEventSpy.mostRecentCall.args[1], ISSUE_URL);

    // These links lack `data-url`, so the component lets the clicks through;
    // `href="#"` keeps them from navigating anywhere.
    click(find('a.other')!);
    click(find('a.user-mention')!);
    assert.strictEqual(handleClickEventSpy.callCount, 1);
  });

  it('registers command handlers', () => {
    let newTab = jasmine.createSpy('openIssueishLinkInNewTab');
    let browser = jasmine.createSpy('openLinkInBrowser');
    let switchTo = jasmine.createSpy('switchToIssueish');
    let { find } = build({
      html: `<p><a data-url="${ISSUE_URL}" href="${ISSUE_URL}">#123</a></p>`,
      openIssueishLinkInNewTab: newTab,
      openLinkInBrowser: browser,
      switchToIssueish: switchTo
    });
    let link = find('a')!;

    atom.commands.dispatch(link, commandName('open-link-in-new-tab'));
    assert.strictEqual(newTab.mostRecentCall.args[0], ISSUE_URL);

    atom.commands.dispatch(link, commandName('open-link-in-this-tab'));
    assert.deepEqual(switchTo.mostRecentCall.args, ['aaa', 'bbb', 123]);

    atom.commands.dispatch(link, commandName('open-link-in-browser'));
    assert.deepEqual(browser.mostRecentCall.args, [ISSUE_URL]);
  });

  it('adds tooltips to user mentions and issueish links, and removes them on unmount', () => {
    let { find, unmount } = build({
      html: `
        <p>
          <a class="user-mention" href="https://github.com/someone">@someone</a>
          <a class="issue-link" data-url="${ISSUE_URL}" href="${ISSUE_URL}">#123</a>
        </p>
      `
    });
    let mention = find('.user-mention')!;
    let issue = find('.issue-link')!;
    assert.strictEqual(atom.tooltips.findTooltips(mention).length, 1);
    assert.strictEqual(atom.tooltips.findTooltips(issue).length, 1);

    unmount();
    assert.strictEqual(atom.tooltips.findTooltips(mention).length, 0);
    assert.strictEqual(atom.tooltips.findTooltips(issue).length, 0);
  });

  describe('opening issueish links', () => {
    let find: ReturnType<typeof build>['find'];

    beforeEach(() => {
      ({ find } = build({
        html: `<p><a class="issue-link" data-url="${ISSUE_URL}" href="${ISSUE_URL}">an issueish link</a></p>`,
        handleClickEvent,
        openIssueishLinkInNewTab,
        openLinkInBrowser
      }));
    });

    it('opens the item in a pane, activating it unless a modifier is held', () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}) as never);
      let link = find('a.issue-link')!;

      click(link);
      assert.strictEqual(open.callCount, 1);
      assert.deepEqual(open.mostRecentCall.args[1], { activateItem: true });

      click(link, { metaKey: true });
      assert.strictEqual(open.callCount, 2);
      assert.deepEqual(open.mostRecentCall.args[1], { activateItem: false });

      click(link, { ctrlKey: true });
      assert.strictEqual(open.callCount, 3);
      assert.deepEqual(open.mostRecentCall.args[1], { activateItem: false });
    });

    it('opens the item in the browser if shift is held', () => {
      let open = spyOn(atom.workspace, 'open');
      let openExternal = spyOn(atom, 'openExternal').andReturn(Promise.resolve());

      click(find('a.issue-link')!, { shiftKey: true });
      assert.deepEqual(openExternal.mostRecentCall.args, [ISSUE_URL]);
      assert.isFalse(open.wasCalled);
    });
  });

  describe('the markdown prop', () => {
    function buildMarkdown(markdown: () => string) {
      return render(() => ({ markdown: markdown(), switchToIssueish: async () => {} }));
    }

    it('renders markdown', () => {
      let { find } = buildMarkdown(() => '[link text](https://github.com)');
      let link = find('.github-DotComMarkdownHtml a')!;
      assert.strictEqual(link.getAttribute('href'), 'https://github.com');
      assert.strictEqual(link.textContent, 'link text');
    });

    it('rebuilds the DOM only when the rendered HTML changes', () => {
      let [markdown, setMarkdown] = createSignal('# Zero');
      let { find } = buildMarkdown(markdown);
      let first = find('h1')!;
      assert.strictEqual(first.textContent, 'Zero');

      // Different source, same HTML: the existing nodes (and their tooltips)
      // should survive.
      setMarkdown('#  Zero');
      assert.strictEqual(find('h1'), first);

      setMarkdown('# One');
      assert.notStrictEqual(find('h1'), first);
      assert.strictEqual(find('h1')!.textContent, 'One');
    });

    it('sanitizes malicious markup', () => {
      let { find } = buildMarkdown(() => '<img src=x onerror=alert(1)>');
      let img = find('.github-DotComMarkdownHtml img');
      if (img) assert.isFalse(img.hasAttribute('onerror'));
    });

    it('prefers directly provided HTML', () => {
      let { find } = render(
        () =>
          ({
            markdown: '# From markdown',
            html: '<h1>As HTML</h1>',
            switchToIssueish: async () => {}
          }) as never
      );
      assert.strictEqual(find('h1')!.textContent, 'As HTML');
    });
  });
});
