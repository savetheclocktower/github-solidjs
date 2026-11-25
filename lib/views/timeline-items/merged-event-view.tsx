import { Show } from 'solid-js';

import Octicon from '../../atom/octicon';
import { graphql, ResultOf } from '../../graphql/index';
import TimeAgo from '../time-ago';

export const MERGED_EVENT_VIEW_ITEM = graphql(`
  fragment mergedEventView_item on MergedEvent {
    actor {
      avatarUrl
      login
    }
    commit {
      oid
    }
    mergeRefName
    createdAt
  }
`);

export default function MergedEventView(props: {
  item: ResultOf<typeof MERGED_EVENT_VIEW_ITEM>;
}) {
  const actor = () => props.item.actor;
  return (
    <div class="merged-event">
      <Octicon class="pre-timeline-item-icon" icon="git-merge" />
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
      <span class="merged-event-header">
        <span class="username">{actor()?.login ?? 'someone'}</span> merged{' '}
        <Show when={props.item.commit} fallback="a commit">
          {(commit) => (
            <>
              commit <span class="sha">{commit().oid.slice(0, 8)}</span>
            </>
          )}
        </Show>{' '}
        into <span class="merge-ref">{props.item.mergeRefName}</span> on{' '}
        <TimeAgo time={props.item.createdAt} displayStyle="long" />
      </span>
    </div>
  );
}
