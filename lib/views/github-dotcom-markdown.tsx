import { CommandEvent, CompositeDisposable, Disposable } from 'atom';
import cx from 'classnames';
import {
  createEffect,
  createMemo,
  createSignal,
  getOwner,
  mergeProps,
  onCleanup
} from 'solid-js';

import Commands, { Command } from '../atom/commands';

import { eventHasElementTarget, renderMarkdown, sanitizeHTML } from '../helpers';
import IssueishTooltipItem from '../items/issueish-tooltip-item';
import UserMentionTooltipItem from '../items/user-mention-tooltip-item';
import { commandName } from '../package-config';

import {
  getDataFromGithubUrl,
  handleClickEvent,
  openIssueishLinkInNewTab,
  openLinkInBrowser as defaultOpenLinkInBrowser
} from './issueish-link';

type Source =
  { html: string; markdown?: never } | { html?: never; markdown: string };

type GithubDotcomMarkdownProps = {
  class?: string;

  switchToIssueish(owner: string, name: string, number: number): Promise<void>;
  handleClickEvent?(event: MouseEvent, url: string): unknown;
  // DIFFERENT SIGNATURE than the other methods of the same name!
  openIssueishLinkInNewTab?(url: string): Promise<object>;
  openLinkInBrowser?(url: string): unknown;
} & Source;

export function GithubDotcomMarkdown(rawProps: GithubDotcomMarkdownProps) {
  let props = mergeProps(
    {
      class: '',
      handleClickEvent,
      openIssueishLinkInNewTab,
      openLinkInBrowser: defaultOpenLinkInBrowser
    },
    rawProps
  );

  // Both sources are untrusted: GitHub's HTML, and Markdown that may contain
  // raw HTML. `sanitizeHTML` handles both.
  let html = createMemo(() => {
    return props.html !== undefined ? props.html : renderMarkdown(props.markdown);
  });

  let rootClassNames = () =>
    cx('github-DotComMarkdownHtml', 'native-key-bindings', props.class);

  const handleClick = (event: MouseEvent) => {
    if (!eventHasElementTarget(event)) return;
    if (event.target.dataset.url) {
      return props.handleClickEvent?.(event, event.target.dataset.url);
    } else {
      return null;
    }
  };

  const openLinkInNewTab = (event: CommandEvent<HTMLDivElement>) => {
    if (!eventHasElementTarget(event) || !event.target.dataset.url) {
      throw new Error('Impossible');
    }
    return props.openIssueishLinkInNewTab?.(event.target.dataset.url, {});
  };

  const openLinkInThisTab = (event: CommandEvent<HTMLDivElement>) => {
    if (!eventHasElementTarget(event)) return;
    if (!event.target.dataset.url) return;
    const { repoOwner, repoName, issueishNumber } = getDataFromGithubUrl(
      event.target.dataset.url
    );
    props.switchToIssueish(repoOwner, repoName, issueishNumber);
  };

  const openLinkInBrowser = (
    event: MouseEvent | CommandEvent<HTMLDivElement>
  ) => {
    if (!(event.target instanceof HTMLElement)) return;
    let url = event.target.getAttribute('href');
    if (!url) return;
    return props.openLinkInBrowser?.(url);
  };

  let [root, setRoot] = createSignal<HTMLDivElement>();
  let owner = getOwner();

  createEffect(() => {
    let el = root();
    if (!el) return;
    el.replaceChildren(sanitizeHTML(html()));

    let tooltipSubs = new CompositeDisposable();

    let mentionElements = Array.from(el.querySelectorAll('.user-mention'));
    for (let node of mentionElements) {
      if (!(node instanceof HTMLElement)) continue;
      let item = new UserMentionTooltipItem(node.textContent, owner);
      tooltipSubs.add(
        atom.tooltips.add(node, {
          trigger: 'hover',
          delay: { show: 0, hide: 0 },
          class: 'github-Popover',
          item
        })
      );
      tooltipSubs.add(new Disposable(() => item.destroy()));
    }

    let issueElements = Array.from(el.querySelectorAll('.issue-link'));
    for (let node of issueElements) {
      if (!(node instanceof HTMLElement)) continue;
      let href = node.getAttribute('href');
      if (!href) continue;
      let item = new IssueishTooltipItem(href, owner);
      tooltipSubs.add(
        atom.tooltips.add(node, {
          trigger: 'hover',
          delay: { show: 0, hide: 0 },
          class: 'github-Popover',
          item
        })
      );
      tooltipSubs.add(new Disposable(() => item.destroy()));
    }
    onCleanup(() => tooltipSubs.dispose());
  });

  return (
    <>
      <div
        class={rootClassNames()}
        tabIndex={-1}
        ref={setRoot}
        onClick={handleClick}
      />
      <Commands target={root()!}>
        <Command
          command={commandName('open-link-in-new-tab')}
          callback={openLinkInNewTab}
        />
        <Command
          command={commandName('open-link-in-browser')}
          callback={openLinkInBrowser}
        />
        <Command
          command={commandName('open-link-in-this-tab')}
          callback={openLinkInThisTab}
        />
      </Commands>
    </>
  );
}
