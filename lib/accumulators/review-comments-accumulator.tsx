import {
  PullRequestReviewComment,
  PullRequestReviewThread
} from '@octokit/graphql-schema';
import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { Disposable } from 'atom';

import { JSX } from 'solid-js/jsx-runtime';

import { EMOJI_REACTIONS_CONTROLLER_REACTABLE } from '../controllers/emoji-reactions-controller';

import { ResultOf, VariablesOf, graphql, readFragment } from '../graphql/index';
import { PAGE_SIZE, PAGINATION_WAIT_TIME_MS } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import Console from '../utils/console';
import { QueryError } from '../views/query-error-view';

import Accumulator from './accumulator';
import {
  RCAReviewComment,
  RCAReviewThread
} from './review-threads-accumulator';

const DEBUG = true;
const CONSOLE = new Console('[ReviewCommentsAccumulator]', { enabled: DEBUG });

export const REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD = graphql(
  `
    fragment reviewCommentsAccumulator_reviewThread on PullRequestReviewThread {
      __typename
      id
      diffSide
      line
      startLine
      originalLine
      isResolved
      resolvedBy {
        login
      }
      # TEMP
      comments(first: $commentCount, after: $commentCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            author {
              avatarUrl
              login
              url
            }
            bodyHTML
            body
            isMinimized
            state
            viewerCanReact
            viewerCanUpdate
            path
            position
            createdAt
            lastEditedAt
            url
            authorAssociation
            line
            originalLine
            startLine
            originalStartLine
            outdated
            ...emojiReactionsController_reactable
          }
        }
      }
    }
  `,
  [EMOJI_REACTIONS_CONTROLLER_REACTABLE]
);

const QUERY = graphql(
  `
    query reviewCommentsAccumulatorQuery(
      $id: ID!
      $commentCount: Int!
      $commentCursor: String
    ) {
      node(id: $id) {
        __typename
        ... on PullRequestReviewThread {
          ...reviewCommentsAccumulator_reviewThread
        }
      }
    }
  `,
  [REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD]
);

// interface QueryParams {
//   id: string;
//   commentCount: number;
//   commentCursor?: string | null;
//   [key: string]: unknown;
// }

// interface QueryResult {
//   node: Pick<PullRequestReviewThread, 'comments'>;
// }

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

type FragmentResult = ResultOf<
  typeof REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD
>;

function useReviewCommentsAccumulatorInfiniteQuery(threadId: string) {
  let initialParams = () => ({ id: threadId, commentCount: PAGE_SIZE });
  const client = useGithubClient();

  return useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => {
    return {
      queryKey: KEYS.reviewCommentsAccumulatorInfiniteQuery(threadId),
      async queryFn({ pageParam }) {
        return await gqlQuery<QueryResult>(client(), QUERY, pageParam);
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        if (lastPage.node?.__typename !== 'PullRequestReviewThread') {
          return undefined;
        }
        let frag = readFragment(
          REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD,
          lastPage.node
        );
        let { hasNextPage, endCursor } = frag.comments?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return { ...initialParams(), commentCursor: endCursor };
      }
    };
  });
}

interface ReviewCommentsAccumulatorProps {
  thread: RCAReviewThread;
  threadId: string;

  children(bundle: {
    error: Error | null | undefined;
    comments: RCAReviewComment[];
    loading: boolean;
  }): JSX.Element;

  onDidRefetch(callback: () => unknown): Disposable;
}

export default function ReviewCommentsAccumulator(
  props: ReviewCommentsAccumulatorProps
) {
  const $query = useReviewCommentsAccumulatorInfiniteQuery(props.threadId);

  const locator = (page: QueryResult) => {
    if (page.node?.__typename !== 'PullRequestReviewThread') return [];
    let frag = readFragment(
      REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD,
      page.node
    );
    let results = (frag.comments.edges ?? [])
      .map((edge) => edge?.node)
      .filter((node) => !!node);
    return results;
  };

  return (
    <Accumulator
      query={$query}
      locator={locator}
      waitTimeMs={PAGINATION_WAIT_TIME_MS}
      onDidRefetch={props.onDidRefetch}
      debugName="A:ReviewCommentsAccumulator"
    >
      {(error, comments, loading) => {
        CONSOLE.log('Accumulated commments:', comments);
        return props.children({ error, comments, loading });
      }}
    </Accumulator>
  );
}
