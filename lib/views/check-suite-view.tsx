import { For, Show } from 'solid-js';

import Octicon from '../atom/octicon';

import { buildStatusFromCheckResult } from '../models/build-status';

import { FragmentOf, graphql, readFragment, ResultOf } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';

import CheckRunView, { CheckRun } from './check-run-view';

export const CHECK_SUITE_VIEW_CHECK_SUITE = graphql(`
  fragment checkSuiteView_checkSuite on CheckSuite {
    app {
      name
    }
    status
    conclusion
  }
`);

export type CheckSuite = FragmentOf<typeof CHECK_SUITE_VIEW_CHECK_SUITE>;
export type ResolvedCheckSuite = ResultOf<typeof CHECK_SUITE_VIEW_CHECK_SUITE>;

interface CheckSuiteViewProps {
  checkSuite: CheckSuite;
  checkRuns: CheckRun[];
  switchToIssueish: ActionMethods['switchToIssueish'];
}

export default function CheckSuiteView(props: CheckSuiteViewProps) {
  const checkSuite = () =>
    readFragment(CHECK_SUITE_VIEW_CHECK_SUITE, props.checkSuite);
  const sb = () => buildStatusFromCheckResult(checkSuite());

  return (
    <>
      <li class="github-PrStatuses-list-item">
        <span class="github-PrStatuses-list-item-icon">
          <Octicon
            icon={sb().icon}
            class={`github-PrStatuses--${sb().classSuffix}`}
          />
        </span>
        <Show when={checkSuite().app}>
          <span class="github-PrStatuses-list-item-context">
            <strong>{checkSuite().app!.name}</strong>
          </span>
        </Show>
      </li>
      {/* Each run is its own list item after the suite's. */}
      <For each={props.checkRuns}>
        {(run) => (
          <CheckRunView
            checkRun={run}
            switchToIssueish={props.switchToIssueish}
          />
        )}
      </For>
    </>
  );
}
