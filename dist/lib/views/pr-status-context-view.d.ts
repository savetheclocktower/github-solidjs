import { FragmentOf } from '../graphql/index';
export declare const PR_STATUS_CONTEXT_VIEW_CONTEXT: import("gql.tada").TadaDocumentNode<{
    context: string;
    description: string | null;
    state: "ERROR" | "EXPECTED" | "FAILURE" | "PENDING" | "SUCCESS";
    targetUrl: string | null;
}, {}, {
    fragment: "prStatusContextView_context";
    on: "StatusContext";
    masked: false;
}>;
interface PullRequestStatusContextViewProps {
    context: FragmentOf<typeof PR_STATUS_CONTEXT_VIEW_CONTEXT>;
}
export declare function PullRequestStatusContextView(props: PullRequestStatusContextViewProps): import("solid-js").JSX.Element;
export {};
