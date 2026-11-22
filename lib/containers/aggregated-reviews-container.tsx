// aggregated-reviews-container
import { useQuery } from '@tanstack/solid-query';
import { Emitter } from 'atom';
import { Accessor, createEffect, Match, Switch } from 'solid-js';
import { JSX } from 'solid-js/jsx-runtime';

import { PR_CHECKOUT_CONTROLLER_PULL_REQUEST } from '../controllers/pr-checkout-controller';

import ReviewSummariesAccumulator, {
  REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST,
  RSAPullRequestReview
} from '../accumulators/review-summaries-accumulator';
import ReviewThreadsAccumulator, {
  RCAGroupedCommentsByThread,
  REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST
} from '../accumulators/review-threads-accumulator';
import {
  FragmentOf,
  graphql,
  readFragment,
  ResultOf,
  VariablesOf
} from '../graphql/index';
import { PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import Console from '../utils/console';
import { QueryError, useReportQueryError } from '../views/query-error-view';

const DEBUG = false;
const CONSOLE = new Console('[AggregatedReviewsContainer]', { enabled: DEBUG });

export const AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST = graphql(
  `
    fragment aggregatedReviewsContainer_pullRequest on PullRequest {
      id
      url
      ...reviewSummariesAccumulator_pullRequest
      ...reviewThreadsAccumulator_pullRequest
    }
  `,
  [
    REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST,
    REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST
  ]
);

const QUERY = graphql(
  `
    query aggregatedReviewsContainerRefetchQuery(
      $prId: ID!
      $reviewCount: Int!
      $reviewCursor: String
      $threadCount: Int!
      $threadCursor: String
      $commentCount: Int!
      $commentCursor: String
    ) {
      pullRequest: node(id: $prId) {
        ...prCheckoutController_pullRequest
        ...aggregatedReviewsContainer_pullRequest
      }
    }
  `,
  [
    PR_CHECKOUT_CONTROLLER_PULL_REQUEST,
    AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST
  ]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

interface _QueryParams {
  prId: string;
  reviewCount: number;
  reviewCursor?: string | null;
  threadCount: number;
  threadCursor?: string | null;
  commentCount: number;
  commentCursor?: string | null;
  [key: string]: unknown;
}

export interface AggregatedReviewsContainerProps {
  prId: string;
  pullRequest?: FragmentOf<typeof AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST>;

  children(props: {
    errors: QueryError[] | null;
    summaries: RSAPullRequestReview[];
    commentThreads: RCAGroupedCommentsByThread;
    loading: boolean;
  }): JSX.Element;
}

function useAggregatedReviewsContainerQuery(
  prId: string,
  enabled: Accessor<boolean>
) {
  const variables = () => ({
    prId,
    reviewCount: PAGE_SIZE,
    threadCount: PAGE_SIZE,
    commentCount: PAGE_SIZE
  });

  const client = useGithubClient();

  return useQuery<QueryResult, QueryError>(() => {
    return {
      queryKey: KEYS.aggregatedReviewsContainer(prId),
      async queryFn() {
        return await gqlQuery<QueryResult, QueryParams>(
          client(),
          QUERY,
          variables()
        );
      },
      enabled: enabled()
    };
  });
}

export default function AggregatedReviewsContainer(
  props: AggregatedReviewsContainerProps
) {
  // We can either fetch our own PR or have it supplied by a parent.
  let enabled = () => !props.pullRequest;
  const $query = useAggregatedReviewsContainerQuery(props.prId, enabled);

  let pullRequest = () => {
    if (props.pullRequest) {
      return readFragment(
        AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST,
        props.pullRequest
      );
    }
    if ($query.isSuccess && !$query.isPending) {
      if ($query.data.pullRequest?.__typename !== 'PullRequest') {
        return null;
      }
      return readFragment(
        AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST,
        $query.data.pullRequest
      );
    }
    return null;
  };

  let emitter = new Emitter();
  const reportQueryError = useReportQueryError();

  const refetch = () =>
    $query
      .refetch()
      .then(() => emitter.emit('did-refetch'))
      .catch((err) => {
        reportQueryError('Unable to refetch reviews', err);
      });

  const onDidRefetch = (callback: () => unknown) => {
    return emitter.on('did-refetch', callback);
  };

  createEffect(() => {
    let pr = pullRequest();
    if (pr) {
      CONSOLE.log('Got PR data:', pr);
    }
  });

  return (
    <Switch fallback={<p>Loading…</p>}>
      <Match when={pullRequest()}>
        <p>ARC: is PR</p>
        <ReviewSummariesAccumulator
          onDidRefetch={onDidRefetch}
          pullRequest={pullRequest()!}
          prId={pullRequest()!.id}
        >
          {({ error: summaryError, summaries, loading: summariesLoading }) => {
            CONSOLE.log('Accumulating summaries:', summaries);
            return (
              <ReviewThreadsAccumulator
                onDidRefetch={onDidRefetch}
                pullRequest={pullRequest()!}
                url={pullRequest()!.url}
              >
                {(payload) => {
                  CONSOLE.log('Accumulating threads:', payload.commentThreads);
                  let errors: QueryError[] = [];
                  let result = {
                    errors,
                    summaries,
                    commentThreads: payload.commentThreads,
                    loading: payload.loading || summariesLoading,
                    refetch
                  };

                  if (summaryError) {
                    result.errors.push(summaryError as QueryError);
                  }
                  result.errors.push(...(payload.errors as QueryError[]));
                  return props.children(result);
                }}
              </ReviewThreadsAccumulator>
            );
          }}
        </ReviewSummariesAccumulator>
      </Match>
    </Switch>
  );
}
