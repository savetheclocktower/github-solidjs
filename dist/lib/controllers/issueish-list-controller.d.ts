import { Issue, PullRequest } from '@octokit/graphql-schema';
import { JSX } from 'solid-js';
import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
export interface IssueishListControllerProps {
    results?: Array<PullRequest | Issue>;
    total?: number;
    isLoading: boolean;
    title: string;
    error?: Error;
    resultFilter?(issueish: Issueish): boolean;
    onOpenIssueish(issueish: Issueish): Promise<object>;
    onOpenReviews(issueish: Issueish): Promise<object>;
    onOpenMore?(): unknown;
    emptyComponent?(issueish: Issueish): JSX.Element;
    endpoint?: Endpoint;
    needReviewsButton?: boolean;
}
export default function IssueishListController(rawProps: IssueishListControllerProps): JSX.Element;
