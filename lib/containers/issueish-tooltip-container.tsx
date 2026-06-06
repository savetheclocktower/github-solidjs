import { Issue, PullRequest } from '@octokit/graphql-schema';
import cx from 'classnames';

import Octicon from '../atom/octicon';

import { GHOST_USER } from '../helpers';
import { QueryResult as IssueishTooltipItemQueryResult } from '../items/issueish-tooltip-item';

type IssueishTooltipContainerProps = IssueishTooltipItemQueryResult;

const typeAndStateToIcon: Record<
  | Exclude<Issue['__typename'], undefined>
  | Exclude<PullRequest['__typename'], undefined>,
  { OPEN: string; CLOSED: string; MERGED?: string }
> = {
  Issue: {
    OPEN: 'issue-opened',
    CLOSED: 'issue-closed'
  },
  PullRequest: {
    OPEN: 'git-pull-request',
    CLOSED: 'git-pull-request',
    MERGED: 'git-merge'
  }
};

export default function IssueishTooltipContainer(
  props: IssueishTooltipContainerProps
) {
  let author = props.resource.author || GHOST_USER;

  let { repository, state, number, title, __typename } = props.resource;
  let icons = typeAndStateToIcon[__typename!];
  const icon = icons[state] ?? '';

  return (
    <div class="github-IssueishTooltip">
      <div class="issueish-avatar-and-title">
        <img
          class="author-avatar"
          src={author.avatarUrl}
          title={author.login}
          alt={author.login}
        />
        <h3 class="issueish-title">{title}</h3>
      </div>
      <div class="issueish-badge-and-link">
        <span class={cx('issueish-badge', 'badge', state.toLowerCase())}>
          <Octicon icon={icon} />
          {state.toLowerCase()}
        </span>
        <span class="issueish-link">
          {repository.owner.login}/{repository.name}#{number}
        </span>
      </div>
    </div>
  );
}
