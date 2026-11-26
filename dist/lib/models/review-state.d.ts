import { GraphQLEnum } from '../graphql/index';
type PullRequestReviewState = GraphQLEnum<'PullRequestReviewState'>;
export declare function iconAndCopyForReviewState(state: PullRequestReviewState): {
    icon: string;
    copy: string;
};
export {};
