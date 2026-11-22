import { useQuery } from '@tanstack/solid-query';
import { Match, Show, Switch } from 'solid-js';
import { render } from 'solid-js/web';

import Octicon from '../atom/octicon';

import { USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER } from '../containers/user-mention-tooltip-container';

import { graphql, ResultOf } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

const QUERY = graphql(
  `
    query userMentionTooltipItemQuery($username: String!) {
      repositoryOwner(login: $username) {
        ...userMentionTooltipContainer_repositoryOwner
      }
    }
  `,
  [USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER]
);

type QueryResult = ResultOf<typeof QUERY>;

export default class UserMentionTooltipItem {
  username: string;
  _element?: HTMLDivElement;

  constructor(username: string) {
    this.username = username.startsWith('@') ? username.substring(1) : username;
  }

  getElement() {
    return this.element;
  }

  get element(): HTMLDivElement {
    if (this._element) return this._element;

    this._element = document.createElement('div');
    render(
      () => <UserMentionTooltipItemView username={this.username} />,
      this._element
    );

    return this._element;
  }

  destroy() {
    this.element.remove();
  }
}

function createUserMentionTooltipItemQuery(username: string) {
  const client = useGithubClient();

  return useQuery(() => ({
    queryKey: KEYS.userMentionTooltipItem(username),
    async queryFn() {
      return await gqlQuery<QueryResult>(client(), QUERY, { username });
    }
  }));
}

interface UserMentionTooltipItemViewProps {
  username: string;
}

function UserMentionTooltipItemView(props: UserMentionTooltipItemViewProps) {
  const $query = createUserMentionTooltipItemQuery(props.username);

  const owner = () => $query.data?.repositoryOwner ?? null;

  // A repository owner is either a user (who may have a company) or an
  // organization (which has members).
  const company = () => {
    let o = owner();
    return o && 'company' in o ? o.company : null;
  };
  const memberCount = () => {
    let o = owner();
    return o && 'membersWithRole' in o ? o.membersWithRole.totalCount : null;
  };

  return (
    <Switch>
      <Match when={$query.isError}>
        <div>Could not load information</div>
      </Match>
      <Match when={$query.isSuccess && !owner()}>
        <div>No such user or organization</div>
      </Match>
      <Match when={$query.isSuccess}>
        <div class="github-UserMentionTooltip">
          <div class="github-UserMentionTooltip-avatar">
            <img alt="repository owner's avatar" src={owner()!.avatarUrl} />
          </div>
          <div class="github-UserMentionTooltip-info">
            <div class="github-UserMentionTooltip-info-username">
              <Octicon icon="mention" />
              <strong>{owner()!.login}</strong>
            </div>
            <Show when={company()}>
              <div>
                <Octicon icon="briefcase" />
                <span>{company()}</span>
              </div>
            </Show>
            <Show when={memberCount() !== null}>
              <div>
                <Octicon icon="organization" />
                <span>{memberCount()} members</span>
              </div>
            </Show>

            <div>
              <Octicon icon="repo" />
              <span>{owner()!.repositories.totalCount} repositories</span>
            </div>
          </div>
          {/* TODO: FLOAT CLEARANCE? IN _THIS_ ECONOMY?! */}
          <div style={{ clear: 'both' }} />
        </div>
      </Match>
      <Match when={true}>
        <div class="github-Loader">
          <span class="github-Spinner" />
        </div>
      </Match>
    </Switch>
  );
}
