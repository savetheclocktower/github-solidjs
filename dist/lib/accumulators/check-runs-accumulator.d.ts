import { CheckSuite } from '@octokit/graphql-schema';
import { Disposable } from 'atom';
import { JSX } from 'solid-js';
import { FragmentOf } from '../graphql/index';
import { CHECK_RUN_VIEW_CHECK_RUN } from '../views/check-run-view';
export declare const CHECK_RUNS_ACCUMULATOR_CHECK_SUITE: import("gql.tada").TadaDocumentNode<{
    id: string;
    checkRuns: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: ({
            cursor: string;
            node: {
                id: string;
                status: "PENDING" | "COMPLETED" | "IN_PROGRESS" | "QUEUED" | "REQUESTED" | "WAITING";
                conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                [$tada.fragmentRefs]: {
                    checkRunView_checkRun: "CheckRun";
                };
            } | null;
        } | null)[] | null;
    } | null;
}, {}, {
    fragment: "checkRunsAccumulator_checkSuite";
    on: "CheckSuite";
    masked: true;
}>;
interface CheckRunsAccumulatorProps {
    checkSuite: CheckSuite;
    children(bundle: {
        error?: Error;
        checkRuns: Array<FragmentOf<typeof CHECK_RUN_VIEW_CHECK_RUN>>;
        loading: boolean;
    }): JSX.Element;
    onDidRefetch(callback: () => unknown): Disposable;
}
export declare function CheckRunsAccumulator(props: CheckRunsAccumulatorProps): JSX.Element;
export {};
