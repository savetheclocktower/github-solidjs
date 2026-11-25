import { Show } from 'solid-js';

import Octicon from '../../atom/octicon';
import { graphql, ResultOf } from '../../graphql/index';
import IssueishBadge from '../issueish-badge';
import IssueishLink from '../issueish-link';

export const CROSS_REFERENCED_EVENT_VIEW_ITEM = graphql(`
  fragment crossReferencedEventView_item on CrossReferencedEvent {
    id
    isCrossRepository
    source {
      __typename
      ... on Issue {
        number
        title
        url
        issueState: state
      }
      ... on PullRequest {
        number
        title
        url
        prState: state
      }
      ... on RepositoryNode {
        repository {
          name
          isPrivate
          owner {
            login
          }
        }
      }
    }
  }
`);

type Item = ResultOf<typeof CROSS_REFERENCED_EVENT_VIEW_ITEM>;

/** One referencing issue or pull request: title, number, privacy, state. */
export default function CrossReferencedEventView(props: { item: Item }) {
  const source = () => props.item.source;
  const repo = () => source().repository;
  const repoLabel = () => `${repo().owner.login}/${repo().name}`;
  // Same-repository references read "#12"; others "owner/repo#12".
  const numberLabel = () =>
    props.item.isCrossRepository
      ? `${repoLabel()}#${source().number}`
      : `#${source().number}`;
  const state = () => {
    const s = source();
    return s.__typename === 'Issue' ? s.issueState : s.prState;
  };
  return (
    <div class="cross-referenced-event">
      <div class="cross-referenced-event-label">
        <span class="cross-referenced-event-label-title">{source().title}</span>
        <IssueishLink
          url={source().url}
          class="cross-referenced-event-label-number"
        >
          {numberLabel()}
        </IssueishLink>
      </div>
      <Show when={repo().isPrivate}>
        <div class="cross-referenced-event-private">
          <Octicon
            icon="lock"
            title={`Only people who can see ${repoLabel()} will see this reference.`}
          />
        </div>
      </Show>
      <div class="cross-referenced-event-state">
        <IssueishBadge type={source().__typename} state={state()} />
      </div>
    </div>
  );
}
