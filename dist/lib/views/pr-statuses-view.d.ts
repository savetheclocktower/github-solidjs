import { FragmentOf } from '../graphql/index';
interface PullRequestStatusesViewProps {
    pullRequest: FragmentOf<typeof PR_STATUSES_VIEW_PULL_REQUEST>;
    displayType?: 'check' | 'full';
    switchToIssueish(owner: string, name: string, number: number): Promise<void>;
}
export declare const PR_STATUSES_VIEW_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    id: string;
    recentCommits: {
        edges: ({
            node: {
                commit: {
                    status: {
                        state: "PENDING" | "ERROR" | "EXPECTED" | "FAILURE" | "SUCCESS";
                        contexts: {
                            id: string;
                            state: "PENDING" | "ERROR" | "EXPECTED" | "FAILURE" | "SUCCESS";
                            context: string;
                            description: string | null;
                            targetUrl: string | null;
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
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "prStatusesView_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
export default function PullRequestStatusesView(rawProps: PullRequestStatusesViewProps): import("solid-js").JSX.Element;
export {};
