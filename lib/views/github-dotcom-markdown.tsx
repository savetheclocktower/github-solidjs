import { CommandEvent, CompositeDisposable, Disposable } from 'atom';
import cx from 'classnames';
import { createMemo, mergeProps, onCleanup, onMount } from 'solid-js';

// import UserMentionTooltipItem from '../items/user-mention-tooltip-item';
// import IssueishTooltipItem from '../items/issueish-tooltip-item';
// import RelayEnvironment from './relay-environment';
import { eventHasElementTarget, renderMarkdown } from '../helpers';
import IssueishTooltipItem from '../items/issueish-tooltip-item';
import UserMentionTooltipItem from '../items/user-mention-tooltip-item';

import {
  openLinkInBrowser as defaultOpenLinkInBrowser,
  getDataFromGithubUrl,
  handleClickEvent,
  openIssueishLinkInNewTab
} from './issueish-link';

// TODO: Further simplification. We don't need to do this whole HOC thing.
// Revisit when we know what we're doing with GraphQL.

// relayEnvironment: PropTypes.object.isRequired,
// className: PropTypes.string,
//
// html: PropTypes.string.isRequired,
//
// switchToIssueish: PropTypes.func.isRequired,
// handleClickEvent: PropTypes.func,
// openIssueishLinkInNewTab: PropTypes.func,
// openLinkInBrowser: PropTypes.func,

interface GithubDotcomMarkdownProps {
  class?: string;
  markdown: string;

  switchToIssueish(owner: string, name: string, number: number): Promise<void>;
  handleClickEvent?(event: MouseEvent, url: string): unknown;
  // DIFFERENT SIGNATURE than the other methods of the same name!
  openIssueishLinkInNewTab?(url: string): Promise<object>;
  openLinkInBrowser?(url: string): unknown;
}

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

  let html = createMemo(() => renderMarkdown(props.markdown));

  let rootClassNames = () =>
    cx('github-DotComMarkdownHtml', 'native-key-bindings', props.class);

  let commandsSub: Disposable;
  let clickSub: Disposable;
  let tooltipSubs = new CompositeDisposable();
  onMount(() => {
    if (!refRoot) return;
    commandsSub?.dispose();
    commandsSub = atom.commands.add(refRoot, {
      'github:open-link-in-new-tab': openLinkInNewTab,
      'github:open-link-in-browser': openLinkInBrowser,
      'github:open-link-in-this-tab': openLinkInThisTab
    });

    refRoot.addEventListener('click', handleClick);
    clickSub = new Disposable(() =>
      refRoot.removeEventListener('click', handleClick)
    );

    tooltipSubs?.dispose();
    tooltipSubs = new CompositeDisposable();

    let mentionElements = Array.from(refRoot.querySelectorAll('.user-mention'));
    for (let node of mentionElements) {
      if (!(node instanceof HTMLElement)) continue;
      let item = new UserMentionTooltipItem(node.textContent);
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

    let issueElements = Array.from(refRoot.querySelectorAll('.issue-link'));
    for (let node of issueElements) {
      if (!(node instanceof HTMLElement)) continue;
      let href = node.getAttribute('href');
      if (!href) continue;
      let item = new IssueishTooltipItem(href);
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
  });

  onCleanup(() => {
    commandsSub?.dispose();
    clickSub?.dispose();
    tooltipSubs?.dispose();
  });

  const handleClick = (event: MouseEvent) => {
    if (!eventHasElementTarget(event)) return;
    if (event.target.dataset.url) {
      return props.handleClickEvent?.(event, event.target.dataset.url);
    } else {
      return null;
    }
  };

  const openLinkInNewTab = (
    event: MouseEvent | CommandEvent<HTMLDivElement>
  ) => {
    if (!eventHasElementTarget(event) || !event.target.dataset.url) {
      throw new Error('Impossible');
    }
    return props.openIssueishLinkInNewTab?.(event.target.dataset.url, {});
  };

  const openLinkInThisTab = (
    event: MouseEvent | CommandEvent<HTMLDivElement>
  ) => {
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

  let refRoot: HTMLDivElement | undefined;

  return (
    <div
      class={rootClassNames()}
      tabIndex={-1}
      ref={refRoot}
      innerHTML={html()}
    />
  );
}
