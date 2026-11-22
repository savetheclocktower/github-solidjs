import GithubLoginModel from '../models/github-login-model';
import WorkdirContextPool from '../models/workdir-context-pool';
import ReviewsItem from './reviews-item';
export interface ReviewsItemViewProps {
    workdirContextPool: WorkdirContextPool;
    loginModel: GithubLoginModel;
}
/** The view for a {@link ReviewsItem}. */
export default function ReviewsItemView(props: ReviewsItemViewProps & {
    item: ReviewsItem;
}): import("solid-js").JSX.Element;
