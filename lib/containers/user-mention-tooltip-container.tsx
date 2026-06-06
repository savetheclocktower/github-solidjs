import { Show } from 'solid-js';

import Octicon from '../atom/octicon';

import { FragmentOf, graphql, readFragment } from '../graphql/index';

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

interface UserMentionTooltipContainerProps {
  repositoryOwner: FragmentOf<
    typeof USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER
  >;
}

export default function UserMentionTooltipContainer(
  props: UserMentionTooltipContainerProps
) {
  const owner = () =>
    readFragment(
      USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER,
      props.repositoryOwner
    );

  const company = () => {
    let repoOwner = owner();
    if (repoOwner.__typename === 'User') {
      return repoOwner.company;
    }
    return null;
  };

  const membersWithRole = () => {
    let repoOwner = owner();
    if (repoOwner.__typename === 'Organization') {
      return repoOwner.membersWithRole;
    }
    return null;
  };

  return (
    <div class="github-UserMentionTooltip">
      <div class="github-UserMentionTooltip-avatar">
        <img alt="repository owner's avatar" src={owner().avatarUrl} />
      </div>
      <div class="github-UserMentionTooltip-info">
        <div class="github-UserMentionTooltip-info-username">
          <Octicon icon="mention" />
          <strong>{owner().login}</strong>
        </div>
        <Show when={company()}>
          <div>
            <Octicon icon="briefcase" />
            <span>{company()}</span>
          </div>
        </Show>
        <Show when={membersWithRole()}>
          <div>
            <Octicon icon="organization" />
            <span>{membersWithRole()!.totalCount} members</span>
          </div>
        </Show>
        <div>
          <Octicon icon="repo" />
          <span>{owner().repositories.totalCount} repositories</span>
        </div>
      </div>
      <div style={{ clear: 'both' }} />
    </div>
  );
}
