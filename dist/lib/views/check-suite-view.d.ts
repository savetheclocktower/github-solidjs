import { FragmentOf, ResultOf } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';
import { CheckRun } from './check-run-view';
export declare const CHECK_SUITE_VIEW_CHECK_SUITE: import("gql.tada").TadaDocumentNode<{
    app: {
        name: string;
    } | null;
    status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
    conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
}, {}, {
    fragment: "checkSuiteView_checkSuite";
    on: "CheckSuite";
    masked: false;
}>;
export type CheckSuite = FragmentOf<typeof CHECK_SUITE_VIEW_CHECK_SUITE>;
export type ResolvedCheckSuite = ResultOf<typeof CHECK_SUITE_VIEW_CHECK_SUITE>;
interface CheckSuiteViewProps {
    checkSuite: CheckSuite;
    checkRuns: CheckRun[];
    switchToIssueish: ActionMethods['switchToIssueish'];
}
export default function CheckSuiteView(props: CheckSuiteViewProps): import("solid-js").JSX.Element;
export {};
