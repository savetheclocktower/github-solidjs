import {
  CheckRun,
  CheckRunConnection,
  CheckSuite,
  CheckSuiteConnection
} from '@octokit/graphql-schema';
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient
} from '@tanstack/solid-query';
import { JSX, createEffect } from 'solid-js';

import Octicon from '../atom/octicon';

import Issueish from '../models/issueish';

import { GithubRepository } from '../containers/remote-container';

import { CHECK_SUITES_ACCUMULATOR_COMMIT } from '../accumulators/check-suites-accumulator';
import { CHECK_SUITE_PAGE_SIZE, PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import Console from '../utils/console';

import Accordion from './accordion';
import QueryErrorTile from './query-error-tile';
import StatusDonutChart from './status-donut-chart';
import TimeAgo from './time-ago';

const DEBUG = true;
const CONSOLE = new Console('[IssueishListView]', { enabled: DEBUG });

interface IssueishListViewProps {
  title: string;
  isLoading: boolean;
  total: number;
  issueishes: Issueish[];

  repository?: GithubRepository;

  needReviewsButton?: boolean;
  onIssueishClick(issueish: Issueish): Promise<object>;
  onMoreClick?(): unknown;
  openReviews(issueish?: Issueish): unknown;
  openOnGitHub(url: string): Promise<void>;
  showActionsMenu(issueish: Issueish): void;

  emptyComponent?(...args: unknown[]): JSX.Element;
  error: unknown;
}

type CheckSuitesAccumulatorCommit = {
  id: string;
  checkSuites: CheckSuiteConnection;
};

export function createCheckSuitesInfiniteQuery(issueish: Issueish) {
  const client = useGithubClient();
  return useInfiniteQuery<CheckSuitesAccumulatorCommit>(() => ({
    queryKey: KEYS.checkSuites(issueish),
    async queryFn({ pageParam }) {
      let result = await gqlQuery<CheckSuitesAccumulatorCommit>(
        client(),
        CHECK_SUITES_ACCUMULATOR_COMMIT,
        {
          checkSuiteCount: CHECK_SUITE_PAGE_SIZE,
          after: pageParam
        }
      );
      return result;
    },
    getNextPageParam(lastPage) {
      if (!lastPage.checkSuites.pageInfo.hasNextPage) {
        return undefined;
      }
    },
    initialPageParam() {
      return null;
    }
  }));
}

export interface CheckSuitesAccumulatorProps {
  issueish: Issueish;
}

export default function IssueishListView(props: IssueishListViewProps) {
  const openReviews = (event: Event) => {
    event.stopPropagation();
    props.openReviews(props.issueishes[0]);
  };

  const renderEmptyTile = () => {
    if (props.error) {
      return <QueryErrorTile error={props.error} />;
    }
    if (props.emptyComponent) {
      return props.emptyComponent();
    }
  };

  const renderMoreTile = () => {
    if (!props.onMoreClick) return null;
    return (
      <div class="github-IssueishList-more">
        <a onClick={props.onMoreClick}>More...</a>
      </div>
    );
  };

  const renderLoadingTile = () => {
    return <div class="github-IssueishList-loading">Loading</div>;
  };

  const renderReviewsButton = () => {
    if (!props.needReviewsButton || props.issueishes.length < 1) {
      return null;
    }
    return (
      <button
        class="btn btn-primary btn-sm github-IssueishList-openReviewsButton"
        onClick={openReviews}
      >
        See reviews
      </button>
    );
  };

  const showActionsMenu = (event: Event, issueish: Issueish) => {
    event.preventDefault();
    event.stopPropagation();
    props.showActionsMenu(issueish);
  };

  const renderStatusSummary = (statusCounts: Record<string, number>) => {
    let hasNoStatuses = ['success', 'failure', 'pending'].every((kind) => {
      return statusCounts[kind] === 0;
    });

    if (hasNoStatuses) {
      return (
        <Octicon
          class="github-IssueishList-item github-IssueishList-item--status"
          icon="dash"
        />
      );
    }

    if (
      statusCounts.success > 0 &&
      statusCounts.failure === 0 &&
      statusCounts.pending === 0
    ) {
      return (
        <Octicon
          class="github-IssueishList-item github-IssueishList-item--status"
          icon="check"
        />
      );
    }

    if (
      statusCounts.success === 0 &&
      statusCounts.failure > 0 &&
      statusCounts.pending === 0
    ) {
      return (
        <Octicon
          class="github-IssueishList-item github-IssueishList-item--status"
          icon="x"
        />
      );
    }

    return (
      <StatusDonutChart
        {...statusCounts}
        class="github-IssueishList-item github-IssueishList-item--status"
      />
    );
  };

  return (
    <Accordion
      leftTitle={props.title}
      isLoading={props.isLoading}
      results={props.issueishes}
      total={props.total}
      loadingComponent={renderLoadingTile}
      emptyComponent={renderEmptyTile}
      moreComponent={renderMoreTile}
      reviewsButton={renderReviewsButton}
      onClickItem={props.onIssueishClick}
    >
      {(issueish: Issueish) => {
        // CONSOLE.log(
        //   'This is the raw data:',
        //   props.issueishes,
        //   'to go with issueish:',
        //   issueish
        // );

        return (
          <>
            <img
              class="github-IssueishList-item github-IssueishList-item--avatar"
              src={issueish.getAuthorAvatarURL(32)}
              title={issueish.getAuthorLogin()}
              alt={issueish.getAuthorLogin()}
            />
            <span class="github-IssueishList-item github-IssueishList-item--title">
              {issueish.getTitle()}
            </span>
            <span class="github-IssueishList-item github-IssueishList-item--number">
              #{issueish.getNumber()}
            </span>
            {renderStatusSummary(issueish.getStatusCounts())}
            <TimeAgo
              time={issueish.getCreatedAt()}
              displayStyle="short"
              class="github-IssueishList-item github-IssueishList-item--age"
            />
            <Octicon
              icon="ellipses"
              class="github-IssueishList-item github-IssueishList-item--menu"
              onClick={(event) => showActionsMenu(event, issueish)}
            />
          </>
        );
      }}
    </Accordion>
  );
}

interface RunsBySuiteProps {
  issueish: Issueish;
}

function RunsBySuite(props: RunsBySuiteProps) {}
