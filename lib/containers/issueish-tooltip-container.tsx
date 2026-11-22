import cx from 'classnames';
import { Show } from 'solid-js';

import Octicon from '../atom/octicon';

import { GHOST_USER } from '../helpers';
import { QueryResult as IssueishTooltipItemQueryResult } from '../items/issueish-tooltip-item';

type IssueishTooltipContainerProps = IssueishTooltipItemQueryResult;

type Resource = NonNullable<IssueishTooltipItemQueryResult['resource']>;
type IssueishResource = Extract<
  Resource,
  { __typename: 'Issue' | 'PullRequest' }
>;

const typeAndStateToIcon: Record<
  IssueishResource['__typename'],
  Partial<Record<string, string>>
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

function isIssueish(resource: Resource | null): resource is IssueishResource {
  return (
    resource?.__typename === 'Issue' || resource?.__typename === 'PullRequest'
  );
}

export default function IssueishTooltipContainer(
  props: IssueishTooltipContainerProps
) {
  // A URL can point at many kinds of resource; this tooltip only describes
  // issues and pull requests.
  const issueish = () => (isIssueish(props.resource) ? props.resource : null);

  return (
    <Show when={issueish()}>
      {(resource) => {
        // The query aliases `state`, since its type differs between the two.
        const state = () => {
          let r = resource();
          return r.__typename === 'Issue' ? r.issueState : r.prState;
        };
        const author = () => resource().author ?? GHOST_USER;
        const icon = () =>
          typeAndStateToIcon[resource().__typename][state()] ?? '';

        return (
          <div class="github-IssueishTooltip">
            <div class="issueish-avatar-and-title">
              <img
                class="author-avatar"
                src={author().avatarUrl}
                title={author().login}
                alt={author().login}
              />
              <h3 class="issueish-title">{resource().title}</h3>
            </div>
            <div class="issueish-badge-and-link">
              <span
                class={cx('issueish-badge', 'badge', state().toLowerCase())}
              >
                <Octicon icon={icon()} />
                {state().toLowerCase()}
              </span>
              <span class="issueish-link">
                {resource().repository.owner.login}/{resource().repository.name}
                #{resource().number}
              </span>
            </div>
          </div>
        );
      }}
    </Show>
  );
}
