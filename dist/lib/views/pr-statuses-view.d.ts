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
                        state: "PENDING" | "FAILURE" | "SUCCESS" | "ERROR" | "EXPECTED";
                        contexts: {
                            id: string;
                            state: "PENDING" | "FAILURE" | "SUCCESS" | "ERROR" | "EXPECTED";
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
                                status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                                conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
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
                                            status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                                            conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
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
