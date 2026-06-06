import { StatusContext } from '@octokit/graphql-schema';

import { Show } from 'solid-js';

import Octicon from '../atom/octicon';

import {
  StatusContextName,
  buildStatusFromStatusContext
} from '../models/build-status';

import { FragmentOf, graphql, readFragment } from '../graphql/index';

// context: PropTypes.shape({
//   context: PropTypes.string.isRequired,
//   description: PropTypes.string,
//   state: PropTypes.string.isRequired,
//   targetUrl: PropTypes.string,
// }).isRequired,

export const PR_STATUS_CONTEXT_VIEW_CONTEXT = graphql(`
  fragment prStatusContextView_context on StatusContext {
    context
    description
    state
    targetUrl
  }
`);

interface PullRequestStatusContextViewProps {
  context: FragmentOf<typeof PR_STATUS_CONTEXT_VIEW_CONTEXT>;
}

export function PullRequestStatusContextView(
  props: PullRequestStatusContextViewProps
) {
  const context = () =>
    readFragment(PR_STATUS_CONTEXT_VIEW_CONTEXT, props.context);
  const status = () => {
    return buildStatusFromStatusContext({ state: context().state });
  };

  return (
    <li class="github-PrStatuses-list-item">
      <span class="github-PrStatuses-list-item-icon">
        <Octicon
          icon={status().icon}
          class={`github-PrStatuses--${status().classSuffix}`}
        />
      </span>
      <span class="github-PrStatuses-list-item-context">
        <strong>{context().context}</strong>
        {context().description}
      </span>
      <Show when={!!context().targetUrl}>
        <span class="github-PrStatuses-list-item-details-link">
          <a href={context().targetUrl!}>Details</a>
        </span>
      </Show>
    </li>
  );
}

// TODO: Container?
