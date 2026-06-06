interface ReviewsFooterViewProps {
  commentsResolved: number;
  totalComments: number;
  pullRequestURL: string;

  // Controller actions
  openReviews(): unknown;
}

export default function ReviewsFooterView(props: ReviewsFooterViewProps) {
  return (
    <footer class="github-ReviewsFooterView-footer">
      <span class="github-ReviewsFooterView-footerTitle">Reviews</span>
      <span class="github-ReviewsFooterView">
        <span class="github-ReviewsFooterView-commentCount">
          Resolved{' '}
          <span class="github-ReviewsFooterView-commentsResolved">
            {props.commentsResolved}
          </span>{' '}
          of{' '}
          <span class="github-ReviewsFooterView-totalComments">
            {props.totalComments}
          </span>{' '}
          comments
        </span>
        <progress
          class="github-ReviewsFooterView-progessBar"
          value={props.commentsResolved}
          max={props.totalComments}
        >
          {' '}
          comments{' '}
        </progress>
      </span>
      <button
        class="github-ReviewsFooterView-openReviewsButton btn btn-primary"
        onClick={props.openReviews}
      >
        See reviews
      </button>
      <a
        href={props.pullRequestURL}
        class="github-ReviewsFooterView-reviewChangesButton btn"
      >
        Start a new review
      </a>
    </footer>
  );
}
