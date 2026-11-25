import { PullRequestReviewState } from '@octokit/graphql-schema';
export declare function iconAndCopyForReviewState(state: PullRequestReviewState): {
    icon: string;
    copy: string;
};
