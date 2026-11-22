interface ReviewsFooterViewProps {
    commentsResolved: number;
    totalComments: number;
    pullRequestURL: string;
    openReviews(): unknown;
}
export default function ReviewsFooterView(props: ReviewsFooterViewProps): import("solid-js").JSX.Element;
export {};
