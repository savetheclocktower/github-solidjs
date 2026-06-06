// @ts-ignore
import { shell } from 'electron';
import { splitProps } from 'solid-js';
import { JSX } from 'solid-js/jsx-runtime';
import url from 'url';

import IssueishDetailItem from '../items/issueish-detail-item';

type IssueishLinkProps = {
  url: string;
  children?: JSX.Element;
} & JSX.AnchorHTMLAttributes<HTMLAnchorElement>;

export default function IssueishLink(props: IssueishLinkProps) {
  const handleClick = (event: MouseEvent) => handleClickEvent(event, props.url);

  const [_, rest] = splitProps(props, ['url', 'children']);

  return (
    <a {...rest} onClick={handleClick}>
      {props.children}
    </a>
  );
}

export function handleClickEvent(event: MouseEvent, url: string) {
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
export function openIssueishLinkInNewTab(
  url: string,
  options: { activate?: boolean } = {}
) {
  const uri = getAtomUriForGithubUrl(url);
  if (uri) {
    return openInNewTab(uri, options);
  } else {
    return null;
  }
}

function openInNewTab(
  uri: string,
  { activate = true }: { activate?: boolean } = {}
) {
  return atom.workspace.open(uri, { activateItem: activate });
}

export async function openLinkInBrowser(uri: string) {
  await shell.openExternal(uri);
}

function getAtomUriForGithubUrl(githubUrl: string) {
  return getUriForData(getDataFromGithubUrl(githubUrl));
}

export function getDataFromGithubUrl(githubUrl: string) {
  const { hostname, pathname } = url.parse(githubUrl);
  if (!pathname) throw new Error('Invalid URL');
  const [repoOwner, repoName, type, issueishNumber] = pathname
    .split('/')
    .filter((s) => s);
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
}: {
  hostname: string | null;
  repoOwner: string;
  repoName: string;
  type: string;
  issueishNumber: number;
}) {
  if (
    hostname !== 'github.com' ||
    !['pull', 'issues'].includes(type) ||
    !issueishNumber ||
    isNaN(issueishNumber)
  ) {
    return null;
  } else {
    return IssueishDetailItem.buildURI({
      host: 'github.com',
      owner: repoOwner,
      repo: repoName,
      number: issueishNumber
    });
  }
}
