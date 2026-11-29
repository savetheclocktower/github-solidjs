import { JSX, Show } from 'solid-js';

import Octicon from '../atom/octicon';

import Issueish from '../models/issueish';

import { GithubRepository } from '../containers/remote-container';

import Console from '../utils/console';

import Accordion from './accordion';
import QueryErrorTile from './query-error-tile';
import StatusDonutChart from './status-donut-chart';
import TimeAgo from './time-ago';

const DEBUG = false;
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

  // Rendered once by the Accordion, so it must react on its own: the current
  // pull request usually arrives after the first render.
  const renderReviewsButton = () => (
    <Show when={props.needReviewsButton && props.issueishes.length > 0}>
      <button
        class="btn btn-primary btn-sm github-IssueishList-openReviewsButton"
        onClick={openReviews}
      >
        See reviews
      </button>
    </Show>
  );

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
