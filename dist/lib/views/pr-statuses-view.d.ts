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
                        state: "PENDING" | "FAILURE" | "SUCCESS" | "EXPECTED" | "ERROR";
                        contexts: {
                            id: string;
                            state: "PENDING" | "FAILURE" | "SUCCESS" | "EXPECTED" | "ERROR";
                            [$tada.fragmentRefs]: {
                                prStatusContextView_context: "StatusContext";
                            };
                        }[];
                    } | null;
                };
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "prStatusesView_pullRequest";
    on: "PullRequest";
    masked: true;
}>;
export default function PullRequestStatusesView(rawProps: PullRequestStatusesViewProps): import("solid-js").JSX.Element;
export {};
