import { Show } from 'solid-js';

import Octicon from '../../atom/octicon';
import { graphql, ResultOf } from '../../graphql/index';
import TimeAgo from '../time-ago';

export const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM = graphql(`
  fragment headRefForcePushedEventView_item on HeadRefForcePushedEvent {
    actor {
      avatarUrl
      login
    }
    beforeCommit {
      oid
    }
    afterCommit {
      oid
    }
    createdAt
  }
`);

export const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH = graphql(`
  fragment headRefForcePushedEventView_issueish on PullRequest {
    headRefName
    headRepositoryOwner {
      login
    }
    repository {
      owner {
        login
      }
    }
  }
`);

type Item = ResultOf<typeof HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM>;
export type Issueish = ResultOf<
  typeof HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH
>;

function ShortSha(props: { commit: { oid: string } | null; fallback: string }) {
  return (
    <Show when={props.commit} fallback={props.fallback}>
      {(commit) => <span class="sha">{commit().oid.slice(0, 8)}</span>}
    </Show>
  );
}

export default function HeadRefForcePushedEventView(props: {
  item: Item;
  issueish: Issueish;
}) {
  const actor = () => props.item.actor;
  // A branch on a fork reads as "owner:branch", as on github.com.
  const branch = () => {
    const { headRefName, headRepositoryOwner, repository } = props.issueish;
    const owner = headRepositoryOwner?.login;
    return owner && owner !== repository.owner.login
      ? `${owner}:${headRefName}`
      : headRefName;
  };
  return (
    <div class="head-ref-force-pushed-event">
      <Octicon class="pre-timeline-item-icon" icon="repo-force-push" />
      <Show when={actor()}>
        {(a) => (
          <img
            class="author-avatar"
            src={a().avatarUrl}
            alt={a().login}
            title={a().login}
          />
        )}
      </Show>
      <span class="head-ref-force-pushed-event-header">
        <span class="username">{actor()?.login ?? 'someone'}</span> force-pushed
        the {branch()} branch from{' '}
        <ShortSha commit={props.item.beforeCommit} fallback="an old commit" />{' '}
        to <ShortSha commit={props.item.afterCommit} fallback="a new commit" />{' '}
        at <TimeAgo time={props.item.createdAt} displayStyle="long" />
      </span>
    </div>
  );
}
