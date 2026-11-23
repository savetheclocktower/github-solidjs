import { Disposable } from 'atom';
import { JSX } from 'solid-js';
import { ResultOf } from '../graphql/index';
import { CHECK_RUN_VIEW_CHECK_RUN } from '../views/check-run-view';
/** A check suite, as far as this accumulator is concerned. */
type CheckSuite = ResultOf<typeof CHECK_RUNS_ACCUMULATOR_CHECK_SUITE>;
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
                status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                name: string;
                title: string | null;
                summary: string | null;
                permalink: string;
                detailsUrl: string | null;
            } | null;
        } | null)[] | null;
    } | null;
}, {}, {
    fragment: "checkRunsAccumulator_checkSuite";
    on: "CheckSuite";
    masked: false;
}>;
interface CheckRunsAccumulatorProps {
    checkSuite: CheckSuite;
    children(bundle: {
        error?: Error;
        checkRuns: Array<ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>>;
        loading: boolean;
    }): JSX.Element;
    onDidRefetch(callback: () => unknown): Disposable;
}
export declare function CheckRunsAccumulator(props: CheckRunsAccumulatorProps): JSX.Element;
export {};
