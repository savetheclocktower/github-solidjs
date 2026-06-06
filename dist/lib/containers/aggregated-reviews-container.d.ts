import { JSX } from 'solid-js/jsx-runtime';
import { RCAGroupedCommentsByThread, RCAReviewThread } from '../accumulators/review-threads-accumulator';
import { FragmentOf } from '../graphql/index';
import { QueryError } from '../views/query-error-view';
export declare const AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    id: string;
    url: string;
    [$tada.fragmentRefs]: {
        reviewSummariesAccumulator_pullRequest: "PullRequest";
    } & {
        reviewThreadsAccumulator_pullRequest: "PullRequest";
    };
}, {}, {
    fragment: "aggregatedReviewsContainer_pullRequest";
    on: "PullRequest";
    masked: true;
}>;
export interface AggregatedReviewsContainerProps {
    prId: string;
    pullRequest?: FragmentOf<typeof AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST>;
    children(props: {
        errors: QueryError[] | null;
        summaries: RCAReviewThread[];
        commentThreads: RCAGroupedCommentsByThread;
        loading: boolean;
    }): JSX.Element;
}
export default function AggregatedReviewsContainer(props: AggregatedReviewsContainerProps): JSX.Element;
