import { Disposable } from 'atom';
import { JSX } from 'solid-js';
import { FragmentOf, ResultOf } from '../graphql/index';
import { NonNullableList } from '../types/util';
import { CHECK_RUN_VIEW_CHECK_RUN } from '../views/check-run-view';
export declare const CHECK_SUITES_ACCUMULATOR_COMMIT: import("gql.tada").TadaDocumentNode<{
    id: string;
    checkSuites: {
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
                app: {
                    name: string;
                } | null;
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
            } | null;
        } | null)[] | null;
    } | null;
}, {}, {
    fragment: "checkSuitesAccumulator_commit";
    on: "Commit";
    masked: false;
}>;
type CheckRun = ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>;
/** A check suite as this accumulator fetches it. */
export type CheckSuite = NonNullable<NonNullableList<NonNullable<ResultOf<typeof CHECK_SUITES_ACCUMULATOR_COMMIT>['checkSuites']>['edges']>[number]['node']>;
export type CheckSuitesAccumulatorBundle = {
    errors: Error[];
    suites: CheckSuite[];
    runsBySuite: Map<CheckSuite, CheckRun[]>;
    loading: boolean;
};
interface CheckSuitesAccumulatorProps {
    commit: FragmentOf<typeof CHECK_SUITES_ACCUMULATOR_COMMIT>;
    children(bundle: CheckSuitesAccumulatorBundle): JSX.Element;
    onDidRefetch(callback: () => unknown): Disposable;
}
export declare function CheckSuitesAccumulator(rawProps: CheckSuitesAccumulatorProps): JSX.Element;
export {};
