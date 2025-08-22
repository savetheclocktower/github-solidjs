import { createMemo, createSignal, mergeProps } from 'solid-js';
import { render, Portal } from 'solid-js/web';
import cx from 'classnames';
import { CompositeDisposable, Disposable } from 'event-kit';

import { handleClickEvent, openIssueishLinkInNewTab, openLinkInBrowser, getDataFromGithubUrl } from './issueish-link';
// import UserMentionTooltipItem from '../items/user-mention-tooltip-item';
// import IssueishTooltipItem from '../items/issueish-tooltip-item';
// import RelayEnvironment from './relay-environment';
import { renderMarkdown } from '../helpers';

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

  switchToIssueish(owner: string, name: string, issueishNumber: string): unknown;
  handleClickEvent?(event: MouseEvent, url: string): unknown;
  openIssueishLinkInNewTab?(url: string): unknown;
  openLinkInBrowser?(url: string): unknown;
}

export function GithubDotcomMarkdown(rawProps: GithubDotcomMarkdownProps) {
  let props = mergeProps({
    class: '',
  }, rawProps);

  // const [lastMarkdown, setLastMarkdown] = createSignal(null);

  let html = createMemo(() => {
    return renderMarkdown(props.markdown);
  });


  let rootClassNames = () => cx(
    'github-DotComMarkdownHtml',
    'native-key-bindings',
    props.class
  );

  const handleClick = (event) => {
    if (event.target.dataset.url) {
      return props.handleClickEvent?.(event, event.target.dataset.url);
    } else {
      return null;
    }
  };

  const openLinkInNewTab = (event) => {
    return props.openIssueishLinkInNewTab?.(event.target.dataset.url);
  };

  const openLinkInThisTab = (event) => {
    const { repoOwner, repoName, issueishNumber } = getDataFromGithubUrl(event.target.dataset.url);
    props.switchToIssueish(repoOwner, repoName, issueishNumber);
  };

  const openLinkInBrowser = (event: MouseEvent) => {
    if (!(event.target instanceof HTMLElement)) return;
    let url = event.target.getAttribute('href');
    if (!url) return;
    return props.openLinkInBrowser?.(url);
  };

  let refRoot;

  return (
    <div
      class={rootClassNames()}
      tabIndex={-1}
      ref={refRoot}
      innerHTML={html()}
    />
  );
}
