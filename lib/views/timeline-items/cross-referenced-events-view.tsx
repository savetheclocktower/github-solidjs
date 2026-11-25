import { For, Show } from 'solid-js';

import Octicon from '../../atom/octicon';
import { graphql, ResultOf } from '../../graphql/index';
import TimeAgo from '../time-ago';

import CrossReferencedEventView, {
  CROSS_REFERENCED_EVENT_VIEW_ITEM
} from './cross-referenced-event-view';

export const CROSS_REFERENCED_EVENTS_VIEW_NODES = graphql(
  `
    fragment crossReferencedEventsView_nodes on CrossReferencedEvent {
      id
      referencedAt
      isCrossRepository
      actor {
        login
        avatarUrl
      }
      source {
        __typename
        ... on RepositoryNode {
          repository {
            name
            owner {
              login
            }
          }
        }
      }
      ...crossReferencedEventView_item
    }
  `,
  [CROSS_REFERENCED_EVENT_VIEW_ITEM]
);

type Node = ResultOf<typeof CROSS_REFERENCED_EVENTS_VIEW_NODES>;

const SOURCE_TYPE_LABEL: Record<string, string> = {
  PullRequest: 'a pull request',
  Issue: 'an issue'
};

/** A run of consecutive references to this issue or pull request. */
export default function CrossReferencedEventsView(props: { nodes: Node[] }) {
  const first = () => props.nodes[0];
  return (
    <div class="timeline-item cross-referenced-events">
      <div class="info-row">
        <Octicon class="pre-timeline-item-icon" icon="bookmark" />
        <span class="cross-referenced-event-header">
          <Show
            when={props.nodes.length === 1}
            fallback={
              <span>
                This was referenced{' '}
                <TimeAgo time={first().referencedAt} displayStyle="long" />
              </span>
            }
          >
            <span>
              <Show when={first().actor}>
                {(actor) => (
                  <>
                    <img
                      class="author-avatar"
                      src={actor().avatarUrl}
                      alt={actor().login}
                      title={actor().login}
                    />
                    <strong>{actor().login}</strong>{' '}
                  </>
                )}
              </Show>
              referenced this from{' '}
              {SOURCE_TYPE_LABEL[first().source.__typename]}{' '}
              <Show when={first().isCrossRepository}>
                <span>
                  in{' '}
                  <strong>
                    {first().source.repository.owner.login}/
                    {first().source.repository.name}
                  </strong>{' '}
                </span>
              </Show>
              <TimeAgo time={first().referencedAt} displayStyle="long" />
            </span>
          </Show>
        </span>
      </div>
      <For each={props.nodes}>
        {(node) => <CrossReferencedEventView item={node} />}
      </For>
    </div>
  );
}
