import { For, Show } from 'solid-js';
import Octicon from '../atom/octicon';
import CheckRunView from './check-run-view';
import { buildStatusFromCheckResult } from 'lib/models/build-status';
// import BuildStatus from '../models/build-status';

// RELAY
// checkSuite: {
//   app?: {
//     name: string
//   },
//   status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'REQUESTED'
//   conclusion: 'ACTION_REQUIRED' | 'TIMED_OUT' | 'CANCELLED' | 'FAILURE', 'SUCCESS' | 'NEUTRAL'
// },
// checkRuns: Array<{
//   id: string
// }>

// ACTIONS
// switchToIssueish: function

export default function BareCheckSuiteView (props) {
  const { icon, classSuffix } = buildStatusFromCheckResult(props.checkSuite);

  return (
    <>
      <li class="github-PrStatuses-list-item">
        <span class="github-PrStatuses-list-item-icon">
          <Octicon icon={icon} class={`github-PrStatuses--${classSuffix}`} />
        </span>
        <Show when={props.checkSuite.app}>
          <span class="github-PrStatuses-list-item-context">
            <strong>{props.checkSuite.app.name}</strong>
          </span>
        </Show>
        <For each={props.checkRuns}>
          {(run) => {
            return (
              <CheckRunView
                key={run.id}
                checkRun={run}
                switchToIssueish={props.switchToIssueish}
              />
            )
          }}
        </For>
      </li>
    </>
  )
}

// TODO: Wire it up to the graphql query below:

// graphql`
//     fragment checkSuiteView_checkSuite on CheckSuite {
//       app {
//         name
//       }
//       status
//       conclusion
//     }
//   `,
