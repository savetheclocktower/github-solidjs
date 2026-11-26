import { GraphQLEnum } from '../graphql/index';

type PullRequestReviewState = GraphQLEnum<'PullRequestReviewState'>;
/** How a review's state reads in the UI, as on github.com. */
const REVIEW_DECISION_MAP: Partial<
  Record<PullRequestReviewState, { icon: string; copy: string }>
> = {
  APPROVED: { icon: 'icon-check', copy: 'approved these changes' },
  COMMENTED: { icon: 'icon-comment', copy: 'commented' },
  CHANGES_REQUESTED: { icon: 'icon-alert', copy: 'requested changes' }
};

export function iconAndCopyForReviewState(state: PullRequestReviewState) {
  return REVIEW_DECISION_MAP[state] ?? { icon: '', copy: '' };
}
