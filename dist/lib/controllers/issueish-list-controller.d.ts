import { JSX } from 'solid-js';
import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
import { FragmentOf } from '../graphql/index';
import { QueryError } from '../views/query-error-view';
export declare const ISSUEISH_LIST_CONTROLLER_RESULTS: import("gql.tada").TadaDocumentNode<{
    number: number;
    title: string;
    url: string;
    author: {
        __typename?: "User" | undefined;
        login: string;
        avatarUrl: string;
    } | {
        __typename?: "Bot" | undefined;
        login: string;
        avatarUrl: string;
    } | {
        __typename?: "EnterpriseUserAccount" | undefined;
        login: string;
        avatarUrl: string;
    } | {
        __typename?: "Mannequin" | undefined;
        login: string;
        avatarUrl: string;
    } | {
        __typename?: "Organization" | undefined;
        login: string;
        avatarUrl: string;
    } | null;
    createdAt: string;
    headRefName: string;
    repository: {
        id: string;
        name: string;
        owner: {
            __typename?: "User" | undefined;
            login: string;
        } | {
            __typename?: "Organization" | undefined;
            login: string;
        };
    };
    commits: {
        nodes: ({
            commit: {
                status: {
                    contexts: {
                        id: string;
                        state: "PENDING" | "ERROR" | "EXPECTED" | "FAILURE" | "SUCCESS";
                    }[];
                } | null;
                __typename: "Commit";
                id: string;
                checkSuites: {
                    pageInfo: {
                        hasNextPage: boolean;
                        endCursor: string | null;
                    };
                    edges: ({
                        cursor: string;
                        node: {
                            id: string;
                            status: "PENDING" | "COMPLETED" | "IN_PROGRESS" | "QUEUED" | "REQUESTED" | "WAITING";
                            conclusion: "FAILURE" | "SUCCESS" | "ACTION_REQUIRED" | "CANCELLED" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "TIMED_OUT" | null;
                            app: {
                                name: string;
                            } | null;
                            __typename: "CheckSuite";
                            checkRuns: {
                                pageInfo: {
                                    hasNextPage: boolean;
                                    endCursor: string | null;
                                };
                                edges: ({
                                    cursor: string;
                                    node: {
                                        id: string;
                                        status: "PENDING" | "COMPLETED" | "IN_PROGRESS" | "QUEUED" | "REQUESTED" | "WAITING";
                                        conclusion: "FAILURE" | "SUCCESS" | "ACTION_REQUIRED" | "CANCELLED" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "TIMED_OUT" | null;
                                        name: string;
                                        title: string | null;
                                        summary: string | null;
                                        permalink: string;
                                        detailsUrl: string | null;
                                    } | null;
                                } | null)[] | null;
                            } | null;
                        } | null;
                    } | null)[] | null;
                } | null;
            };
        } | null)[] | null;
    };
}, {}, {
    fragment: "issueishListController_results";
    on: "PullRequest";
    masked: false;
}>;
export interface IssueishListControllerProps {
    results?: FragmentOf<typeof ISSUEISH_LIST_CONTROLLER_RESULTS>[];
    total?: number;
    isLoading: boolean;
    title: string;
    error?: QueryError;
    resultFilter?(issueish: Issueish): boolean;
    onOpenIssueish(issueish: Issueish): Promise<object>;
    onOpenReviews(issueish: Issueish): Promise<object>;
    onOpenMore?(): unknown;
    emptyComponent?(issueish: Issueish): JSX.Element;
    endpoint?: Endpoint;
    needReviewsButton?: boolean;
}
export default function IssueishListController(rawProps: IssueishListControllerProps): JSX.Element;
