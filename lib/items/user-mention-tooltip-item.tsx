import { useQuery } from '@tanstack/solid-query';
import { createRoot, Match, Owner, Show, Switch, untrack } from 'solid-js';
import { insert } from 'solid-js/web';

import Octicon from '../atom/octicon';

import { graphql, ResultOf } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

export const USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER = graphql(`
  fragment userMentionTooltipContainer_repositoryOwner on RepositoryOwner {
    login
    avatarUrl
    repositories {
      totalCount
    }
    ... on User {
      company
    }
    ... on Organization {
      membersWithRole {
        totalCount
      }
    }
  }
`);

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
  const $query = createUserMentionTooltipItemQuery(
    untrack(() => props.username)
  );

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

export default class UserMentionTooltipItem {
  username: string;
  private owner: Owner | null;
  private _element: HTMLDivElement | null = null;
  private disposeView: (() => void) | null = null;

  /**
   * @param owner The reactive owner of the component that shows this tooltip
   *   (`getOwner()` there). The tooltip renders in its own root, outside that
   *   component's tree, so it needs the owner to see its contexts (query
   *   client, GitHub client, Atom services).
   */
  constructor(username: string, owner: Owner | null) {
    this.username = username.startsWith('@') ? username.substring(1) : username;
    this.owner = owner;
  }

  getElement() {
    return this.element;
  }

  get element(): HTMLDivElement {
    if (this._element) return this._element;

    const element = document.createElement('div');
    this._element = element;
    this.disposeView = createRoot((dispose) => {
      insert(element, () => (
        <UserMentionTooltipItemView username={this.username} />
      ));
      return dispose;
    }, this.owner ?? undefined);
    return element;
  }

  destroy() {
    this.disposeView?.();
    this.disposeView = null;
    this._element?.remove();
    this._element = null;
  }
}
