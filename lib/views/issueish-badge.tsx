import cx from 'classnames';
import { splitProps } from 'solid-js';
import { JSX } from 'solid-js/jsx-runtime';

import Octicon from '../atom/octicon';

import { GraphQLEnum } from '../graphql/index';

type PullRequestState = GraphQLEnum<'PullRequestState'>;

export type BadgeType = 'Issue' | 'PullRequest' | 'Unknown';
export type BadgeState = PullRequestState | 'UNKNOWN';

const TYPE_AND_STATE_TO_ICON: Partial<
  Record<BadgeType, Partial<Record<BadgeState, string>>>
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

interface IssueishBadgeOwnProps {
  type: BadgeType;
  state: BadgeState;
}

type IssueishBadgeProps = IssueishBadgeOwnProps &
  JSX.HTMLAttributes<HTMLSpanElement>;

export default function IssueishBadge(props: IssueishBadgeProps) {
  let icon = () => {
    let group = TYPE_AND_STATE_TO_ICON[props.type] ?? {};
    return group[props.state] ?? 'question';
  };

  let [_, otherProps] = splitProps(props, ['type', 'class', 'state']);

  let classNames = () =>
    cx(props.class ?? '', 'github-IssueishBadge', props.state.toLowerCase());

  return (
    <span class={classNames()} {...otherProps}>
      <Octicon icon={icon()} />
      {props.state.toLowerCase()}
    </span>
  );
}
