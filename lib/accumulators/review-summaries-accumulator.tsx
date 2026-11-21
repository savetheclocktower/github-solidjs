import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { Disposable } from 'atom';
import moment from 'moment';
import { JSX } from 'solid-js/jsx-runtime';

import { EMOJI_REACTIONS_CONTROLLER_REACTABLE } from '../controllers/emoji-reactions-controller';

import { FragmentOf, ResultOf, VariablesOf, graphql } from '../graphql/index';
import { PAGE_SIZE, PAGINATION_WAIT_TIME_MS } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import { NonNullableList } from '../types/util';
import Console from '../utils/console';
import { QueryError } from '../views/query-error-view';

import Accumulator from './accumulator';

const DEBUG = true;
const CONSOLE = new Console('[ReviewSummariesAccumulator]', { enabled: DEBUG });

interface ReviewSummariesAccumulatorProps {
  pullRequest: FragmentOf<typeof REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST>;
  prId: string;
  children(bundle: {
    error?: Error;
    summaries: RSAPullRequestReview[];
    loading: boolean;
  }): JSX.Element;
  onDidRefetch(callback: () => unknown): Disposable;
}

export const REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST = graphql(
  `
    fragment reviewSummariesAccumulator_pullRequest on PullRequest {
      url
      reviews(first: $reviewCount, after: $reviewCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            body
            bodyHTML
            state
            submittedAt
            lastEditedAt
            url
            author {
              login
              avatarUrl
              url
            }
            viewerCanUpdate
            authorAssociation
            ...emojiReactionsController_reactable
          }
        }
      }
    }
  `,
  [EMOJI_REACTIONS_CONTROLLER_REACTABLE]
);

export type RSAPullRequest = ResultOf<
  typeof REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST
>;
export type RSAPullRequestReview = NonNullable<
  NonNullableList<
    NonNullable<RSAPullRequest['reviews']>['edges']
  >[number]['node']
>;

const QUERY = graphql(
  `
    query reviewSummariesAccumulatorRefetchQuery(
      $prId: ID!
      $reviewCount: Int!
      $reviewCursor: String
    ) {
      pullRequest: node(id: $prId) {
        ...reviewSummariesAccumulator_pullRequest
      }
    }
  `,
  [REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

// `node(id:)` can return any kind of node; only a pull request has reviews.
function reviewsOf(page: QueryResult) {
  let node = page.pullRequest;
  return node && 'reviews' in node ? node.reviews : null;
}

function useReviewSummariesAccumulatorQuery(prId: string) {
  const initialParams = () => ({ prId, reviewCount: PAGE_SIZE });
  const client = useGithubClient();
  return useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => {
    return {
      queryKey: KEYS.reviewSummariesAccumulator(prId),
      async queryFn({ pageParam }) {
        CONSOLE.log('Sending query data:', pageParam);
        return await gqlQuery<QueryResult, QueryParams>(
          client(),
          QUERY,
          pageParam
        );
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        let { hasNextPage, endCursor } =
          reviewsOf(lastPage)?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return { ...initialParams(), reviewCursor: endCursor };
      }
    };
  });
}

export default function ReviewSummariesAccumulator(
  props: ReviewSummariesAccumulatorProps
) {
  CONSOLE.log('Props:', { ...props });
  const $query = useReviewSummariesAccumulatorQuery(props.prId);
  let locator = (page: InfiniteData<QueryResult>['pages'][0]) => {
    let results = (reviewsOf(page)?.edges ?? [])
      .map((edge) => edge?.node)
      .filter((edge) => !!edge);
    return results;
  };

  return (
    <>
      <p>RSA: Exists</p>
      <Accumulator
        query={$query}
        locator={locator}
        onDidRefetch={props.onDidRefetch}
        waitTimeMs={PAGINATION_WAIT_TIME_MS}
        debugName="A:ReviewSummariesAccumulator"
      >
        {(error, results, loading) => {
          CONSOLE.log('Accumulator gave us results:', results);
          let summaries = Array.from(results).sort((a, b) => {
            return (
              Number(moment(a.submittedAt, moment.ISO_8601)) -
              Number(moment(b.submittedAt, moment.ISO_8601))
            );
          });
          CONSOLE.log('Sorted results are:', summaries);
          return props.children({ error, summaries, loading });
        }}
      </Accumulator>
    </>
  );
}
