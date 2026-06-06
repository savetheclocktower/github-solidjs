import { CheckSuiteConnection } from '@octokit/graphql-schema';
import { JSX } from 'solid-js';
import Issueish from '../models/issueish';
import { GithubRepository } from '../containers/remote-container';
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
export declare function createCheckSuitesInfiniteQuery(issueish: Issueish): import("@tanstack/solid-query").UseInfiniteQueryResult<import("@tanstack/query-core").InfiniteData<CheckSuitesAccumulatorCommit, unknown>, Error>;
export interface CheckSuitesAccumulatorProps {
    issueish: Issueish;
}
export default function IssueishListView(props: IssueishListViewProps): JSX.Element;
export {};
