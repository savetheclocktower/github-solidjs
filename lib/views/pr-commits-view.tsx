import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { createMemo, For, Show } from 'solid-js';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

import PullRequestCommitView, {
  PR_COMMIT_VIEW_ITEM,
  PullRequestCommit
} from './pr-commit-view';
import { QueryError } from './query-error-view';

export const PR_COMMITS_VIEW_PULL_REQUEST = graphql(
  `
    fragment prCommitsView_pullRequest on PullRequest {
      url
      commits(first: $commitCount, after: $commitCursor) {
        pageInfo {
          endCursor
          hasNextPage
        }
        edges {
          cursor
          node {
            commit {
              id
              ...prCommitView_item
            }
          }
        }
      }
    }
  `,
  [PR_COMMIT_VIEW_ITEM]
);

const QUERY = graphql(
  `
    query prCommitsViewQuery(
      $commitCount: Int!
      $commitCursor: String
      $url: URI!
    ) {
      resource(url: $url) {
        ... on PullRequest {
          url
          ...prCommitsView_pullRequest
        }
      }
    }
  `,
  [PR_COMMITS_VIEW_PULL_REQUEST]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

// `resource(url:)` can return any kind of resource; only a pull request has
// commits.
function commitsOf(page: QueryResult) {
  let resource = page.resource;
  return resource && 'commits' in resource ? resource.commits : null;
}

function usePullRequestCommitsViewInfiniteQuery(url: string) {
  const client = useGithubClient();
  let initialPageParam = () => ({ url, commitCount: PAGE_SIZE });
  return useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => {
    return {
      queryKey: KEYS.pullRequestCommits(url),
      async queryFn({ pageParam }) {
        return await gqlQuery(client(), QUERY, pageParam);
      },
      initialPageParam: initialPageParam(),
      getNextPageParam(lastPage) {
        let pageInfo = commitsOf(lastPage)?.pageInfo;
        if (!pageInfo?.hasNextPage) return undefined;
        if (!pageInfo?.endCursor) return undefined;
        return {
          ...initialPageParam(),
          commitCursor: pageInfo.endCursor
        };
      }
    };
  });
}

interface PullRequestCommitsViewProps {
  // Only its URL is used; this view fetches the commits itself.
  pullRequest: { url: string };
  onBranch: boolean;

  // Action
  openCommit(item: { sha: string }): void;
}

export default function PullRequestCommitsView(
  props: PullRequestCommitsViewProps
) {
  const $query = usePullRequestCommitsViewInfiniteQuery(props.pullRequest.url);

  let flatCommitList = createMemo(() => {
    let results: PullRequestCommit[] = [];
    if (!$query.isSuccess) return results;
    for (let page of $query.data?.pages ?? []) {
      let commits = (commitsOf(page)?.edges ?? [])
        .map((edge) => edge?.node?.commit)
        .filter((commit) => !!commit);
      results.push(...commits);
    }
    return results;
  });

  return (
    <>
      <div class="github-PrCommitsView-commitWrapper">
        <For each={flatCommitList()}>
          {(commit) => (
            <PullRequestCommitView
              item={commit}
              onBranch={props.onBranch}
              openCommit={props.openCommit}
            />
          )}
        </For>
      </div>
      <Show when={$query.hasNextPage}>
        <button
          type="button"
          class="github-PrCommitsView-load-more-button btn"
          onClick={() => void $query.fetchNextPage()}
          disabled={$query.isFetchingNextPage}
        >
          Load more
        </button>
      </Show>
    </>
  );
}
