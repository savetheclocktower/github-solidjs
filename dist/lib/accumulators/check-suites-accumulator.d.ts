import { CheckSuite } from '@octokit/graphql-schema';
import { Disposable } from 'atom';
import { JSX } from 'solid-js';
import { FragmentOf, ResultOf } from '../graphql/index';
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
            node: any;
        } | null)[] | null;
    } | null;
}, {}, {
    fragment: "checkSuitesAccumulator_commit";
    on: "Commit";
    masked: true;
}>;
export type CheckSuitesAccumulatorBundle = {
    errors: Error[];
    suites: CheckSuite[];
    runsBySuite: Map<CheckSuite, ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>[]>;
    loading: boolean;
};
interface CheckSuitesAccumulatorProps {
    commit: FragmentOf<typeof CHECK_SUITES_ACCUMULATOR_COMMIT>;
    children(bundle: CheckSuitesAccumulatorBundle): JSX.Element;
    onDidRefetch(callback: () => unknown): Disposable;
}
export declare function CheckSuitesAccumulator(rawProps: CheckSuitesAccumulatorProps): JSX.Element;
export {};
