import { FragmentOf, ResultOf } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';
export declare const CHECK_RUN_VIEW_CHECK_RUN: import("gql.tada").TadaDocumentNode<{
    name: string;
    status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
    conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
    title: string | null;
    summary: string | null;
    permalink: string;
    detailsUrl: string | null;
}, {}, {
    fragment: "checkRunView_checkRun";
    on: "CheckRun";
    masked: false;
}>;
export type CheckRun = FragmentOf<typeof CHECK_RUN_VIEW_CHECK_RUN>;
export type ResolvedCheckRun = ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>;
interface CheckRunViewProps {
    checkRun: CheckRun;
    switchToIssueish: ActionMethods['switchToIssueish'];
}
declare function CheckRunView(props: CheckRunViewProps): import("solid-js").JSX.Element;
export default CheckRunView;
