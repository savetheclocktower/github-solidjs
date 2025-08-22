import { Show } from 'solid-js';
import Octicon from '../atom/octicon';
import { GithubDotcomMarkdown } from './github-dotcom-markdown';
import { buildStatusFromCheckResult, CheckConclusion, CheckStatusName } from '../models/build-status';

export type CheckRun = {
  name: string;
  summary: string;
  status: CheckStatusName;
  conclusion?: CheckConclusion;
  title?: string;
  detailsUrl?: string;
  permalink?: string
};

interface BareCheckRunViewProps {
  // GraphQL
  checkRun: CheckRun;

  // Actions
  switchToIssueish(): unknown
}

function BareCheckRunView (props: BareCheckRunViewProps) {
  const { icon, classSuffix } = buildStatusFromCheckResult(props.checkRun);

  return (
    <li class="github-PrStatuses-list-item github-PrStatuses-list-item--checkRun">
      <span class="github-PrStatuses-list-item-icon">
        <Octicon icon={icon} class={`github-PrStatuses--${classSuffix}`} />
      </span>
      <a
        href={props.checkRun.permalink}
        class="github-PrStatuses--list-item-name"
      >
        {props.checkRun.name}
      </a>
      <div class="github-PrStatuses-list-item-context">
        <Show when={props.checkRun.title}>
          <span class="github-PrStatuses-list-item-title">{props.checkRun.title}</span>
        </Show>
        <Show when={props.checkRun.summary}>
          <GithubDotcomMarkdown
            class="github-PrStatuses-list-item-summary"
            switchToIssueish={props.switchToIssueish}
            markdown={props.checkRun.summary}
          />
        </Show>
      </div>
      <Show when={props.checkRun.detailsUrl}>
        <a
          href={props.checkRun.detailsUrl}
          class="github-PrStatuses-list-item-details-link"
        >
          Details
        </a>
      </Show>
    </li>
  )
}
// TODO: Wire it up to the graphql query below:

// graphql`
//     fragment checkRunView_checkRun on CheckRun {
//       name
//       status
//       conclusion
//       title
//       summary
//       permalink
//       detailsUrl
//     }
//   `,
export default BareCheckRunView
