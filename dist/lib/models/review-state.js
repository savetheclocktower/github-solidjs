'use strict';

/** How a review's state reads in the UI, as on github.com. */
const REVIEW_DECISION_MAP = {
  APPROVED: {
    icon: 'icon-check',
    copy: 'approved these changes'
  },
  COMMENTED: {
    icon: 'icon-comment',
    copy: 'commented'
  },
  CHANGES_REQUESTED: {
    icon: 'icon-alert',
    copy: 'requested changes'
  }
};
function iconAndCopyForReviewState(state) {
  return REVIEW_DECISION_MAP[state] ?? {
    icon: '',
    copy: ''
  };
}

exports.iconAndCopyForReviewState = iconAndCopyForReviewState;
