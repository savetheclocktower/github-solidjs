import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { Disposable } from 'atom';

import { JSX } from 'solid-js/jsx-runtime';

import {
  FragmentOf,
  ResultOf,
  VariablesOf,
  graphql,
  readFragment
} from '../graphql/index';
import { PAGE_SIZE, PAGINATION_WAIT_TIME_MS } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import { NonNullableList } from '../types/util';
import Console from '../utils/console';
import { QueryError } from '../views/query-error-view';

import Accumulator from './accumulator';
import ReviewCommentsAccumulator, {
  REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD
} from './review-comments-accumulator';

const DEBUG = true;
const CONSOLE = new Console('[ReviewThreadsAccumulator]', { enabled: DEBUG });

export const REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST = graphql(
  `
    fragment reviewThreadsAccumulator_pullRequest on PullRequest {
      __typename
      url
      reviewThreads(first: $threadCount, after: $threadCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            isResolved
            resolvedBy {
              login
            }
            viewerCanResolve
            viewerCanUnresolve

            ...reviewCommentsAccumulator_reviewThread
          }
        }
      }
    }
  `,
  [REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD]
);

// A review thread as this accumulator fetches it: its own fields (e.g.,
// `viewerCanResolve`) plus everything from the comments accumulator's
// fragment, which it spreads.
export type RCAReviewThread = NonNullable<
  NonNullableList<
    ResultOf<
      typeof REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST
    >['reviewThreads']['edges']
  >[number]['node']
>;
export type RCAReviewComment = NonNullable<
  NonNullableList<RCAReviewThread['comments']['edges']>[number]['node']
>;

export type RCAGroupedCommentsByThread = Array<{
  thread: RCAReviewThread;
  comments: RCAReviewComment[];
}>;

const QUERY = graphql(
  `
    query reviewThreadsAccumulatorQuery(
      $url: URI!
      $threadCount: Int!
      $threadCursor: String
      $commentCount: Int!
      $commentCursor: String
    ) {
      resource(url: $url) {
        ... on PullRequest {
          ...reviewThreadsAccumulator_pullRequest
        }
      }
    }
  `,
  [REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

// interface QueryParams {
//   url: string;
//   threadCount: number;
//   threadCursor?: string | null;
//   commentCount: number;
//   [key: string]: unknown;
// }
//
// interface QueryResult {
//   resource: PullRequest;
// }

function useReviewThreadsAccumulatorInfiniteQuery(url: string) {
  let initialParams = () => ({
    url,
    commentCount: PAGE_SIZE,
    threadCount: PAGE_SIZE
  });
  const client = useGithubClient();

  return useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => {
    return {
      queryKey: KEYS.reviewThreadsAccumulatorInfinite(url),
      async queryFn({ pageParam }) {
        return await gqlQuery<QueryResult, QueryParams>(
          client(),
          QUERY,
          pageParam
        );
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        let resource = readFragment(
          REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST,
          lastPage.resource
        );
        if (resource?.__typename !== 'PullRequest') return undefined;
        let { hasNextPage, endCursor } = resource.reviewThreads?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return { ...initialParams(), threadCursor: endCursor };
      }
    };
  });
}

interface ReviewThreadsAccumulatorProps {
  pullRequest: FragmentOf<typeof REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST>;
  url: string;
  children(bundle: {
    errors: Error[];
    commentThreads: RCAGroupedCommentsByThread;
    loading: boolean;
  }): JSX.Element;
  onDidRefetch(callback: () => unknown): Disposable;
}

export default function ReviewThreadsAccumulator(
  props: ReviewThreadsAccumulatorProps
) {
  const $query = useReviewThreadsAccumulatorInfiniteQuery(props.url);
  let locator = (page: QueryResult) => {
    let resource = readFragment(
      REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST,
      page.resource
    );
    if (resource?.__typename !== 'PullRequest') return [];
    let results = (resource.reviewThreads.edges ?? [])
      .map((edge) => edge?.node)
      .filter((edge) => !!edge);
    return results;
  };

  const renderReviewThread = (
    payload: {
      commentsByThread: Map<RCAReviewThread, RCAReviewComment[]>;
      errors: Error[];
      loading: boolean;
    },
    threads: RCAReviewThread[]
  ) => {
    CONSOLE.log('renderReviewThread', payload.commentsByThread);
    // Recurse our way through the list of threads, building up one
    // `ReviewCommentsAccumulator` for each thread and popping one item off the
    // front of the list each time. When we run out of threads, we finally call
    // `props.children` and deliver a full map with comments grouped by thread.
    if (threads.length === 0) {
      let commentThreads: RCAGroupedCommentsByThread = [];
      for (let [thread, comments] of payload.commentsByThread) {
        commentThreads.push({ thread, comments });
      }
      CONSOLE.log('Done accumulating comments!', commentThreads);
      return props.children({
        commentThreads,
        errors: payload.errors,
        loading: payload.loading
      });
    }

    let [thread] = threads;
    return (
      <ReviewCommentsAccumulator
        onDidRefetch={props.onDidRefetch}
        thread={thread}
        threadId={thread.id}
      >
        {({ error, comments, loading: threadLoading }) => {
          if (error) {
            payload.errors.push(error);
          }
          payload.commentsByThread.set(thread, comments);
          payload.loading ||= threadLoading;
          return renderReviewThread(payload, threads.slice(1));
        }}
      </ReviewCommentsAccumulator>
    );
  };

  return (
    <Accumulator
      query={$query}
      locator={locator}
      waitTimeMs={PAGINATION_WAIT_TIME_MS}
      onDidRefetch={props.onDidRefetch}
      debugName="A:ReviewThreadsAccumulator"
    >
      {(error, threads, loading) => {
        CONSOLE.log('Accumulating threads:', threads);
        if (error) {
          CONSOLE.error('Error!', error);
          return props.children({
            errors: [error],
            commentThreads: [],
            loading
          });
        }
        return renderReviewThread(
          {
            errors: [],
            commentsByThread: new Map<RCAReviewThread, RCAReviewComment[]>(),
            loading
          },
          threads
        );
      }}
    </Accumulator>
  );
}
