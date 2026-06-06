// import { CheckRun } from '@octokit/graphql-schema';
import { Show } from 'solid-js';

import Octicon from '../atom/octicon';

import { buildStatusFromCheckResult } from '../models/build-status';

import { FragmentOf, ResultOf, graphql, readFragment } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';

import { GithubDotcomMarkdown } from './github-dotcom-markdown';

export const CHECK_RUN_VIEW_CHECK_RUN = graphql(`
  fragment checkRunView_checkRun on CheckRun {
    name
    status
    conclusion
    title
    summary
    permalink
    detailsUrl
  }
`);

export type CheckRun = FragmentOf<typeof CHECK_RUN_VIEW_CHECK_RUN>;
export type ResolvedCheckRun = ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>;

interface CheckRunViewProps {
  // GraphQL
  checkRun: CheckRun;

  // Actions
  switchToIssueish: ActionMethods['switchToIssueish'];
}

function CheckRunView(props: CheckRunViewProps) {
  let checkRun = () => readFragment(CHECK_RUN_VIEW_CHECK_RUN, props.checkRun);
  let sb = () => buildStatusFromCheckResult(checkRun());

  return (
    <li class="github-PrStatuses-list-item github-PrStatuses-list-item--checkRun">
      <span class="github-PrStatuses-list-item-icon">
        <Octicon
          icon={sb().icon}
          class={`github-PrStatuses--${sb().classSuffix}`}
        />
      </span>
      <a href={checkRun().permalink} class="github-PrStatuses--list-item-name">
        {checkRun().name}
      </a>
      <div class="github-PrStatuses-list-item-context">
        <Show when={checkRun().title}>
          <span class="github-PrStatuses-list-item-title">
            {checkRun().title}
          </span>
        </Show>
        <Show when={checkRun().summary}>
          <GithubDotcomMarkdown
            class="github-PrStatuses-list-item-summary"
            switchToIssueish={props.switchToIssueish}
            markdown={checkRun().summary ?? ''}
          />
        </Show>
      </div>
      <Show when={checkRun().detailsUrl}>
        <a
          href={checkRun().detailsUrl!}
          class="github-PrStatuses-list-item-details-link"
        >
          Details
        </a>
      </Show>
    </li>
  );
}

export default CheckRunView;
