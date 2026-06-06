import {
  Commit,
  PullRequest,
  PullRequestReviewThread
} from '@octokit/graphql-schema';
import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
// 
import { For, createMemo } from 'solid-js';

import {
  FragmentOf,
  ResultOf,
  VariablesOf,
  graphql,
  readFragment
} from '../graphql/index';
import { PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

import PullRequestCommitView, { PR_COMMIT_VIEW_ITEM } from './pr-commit-view';
import { QueryError } from './query-error-view';

// Just for syntax highlighting.
function gql(strings: TemplateStringsArray) {
  return strings.join('');
}

// ${PR_COMMIT_VIEW_ITEM}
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

// ${PR_COMMITS_VIEW_PULL_REQUEST}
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

interface _QueryParams {
  commitCount: number;
  commitCursor?: string | null;
  url: string;
}

interface _QueryResult {
  node: PullRequestReviewThread;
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
        if (lastPage.resource?.__typename !== 'PullRequest') {
          return undefined;
        }
        let fragment: FragmentOf<typeof PR_COMMITS_VIEW_PULL_REQUEST> =
          readFragment(PR_COMMITS_VIEW_PULL_REQUEST, lastPage.resource);
        // let { pageInfo } = readFragment(lastPage.resource).comments ?? {};
        let pageInfo = fragment.comments.pageInfo;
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
  pullRequest: PullRequest & {
    recentCommits: PullRequest['commits'];
    countedCommits?: {
      totalCount: number;
    };
  };
  onBranch: boolean;

  // Action
  openCommit(item: { sha: string }): void;
}

type AugmentedCommit = Commit & {
  shortSha: Commit['abbreviatedOid'];
  sha: Commit['oid'];
};

export default function PullRequestCommitsView(
  props: PullRequestCommitsViewProps
) {
  const $query = usePullRequestCommitsViewInfiniteQuery(props.pullRequest.url);

  let flatCommitList = createMemo(() => {
    let results: AugmentedCommit[] = [];
    if (!$query.isSuccess) return results;
    for (let page of $query.data?.pages ?? []) {
      let commits = (page.node.pullRequest.commits.edges ?? [])
        .map((edge) => {
          return edge?.node?.commit;
        })
        .filter((edge) => !!edge);
      results.push(...(commits as AugmentedCommit[]));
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
    </>
  );
}
