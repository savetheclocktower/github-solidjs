export declare const ISSUE_TIMELINE_CONTROLLER_ISSUE: import("gql.tada").TadaDocumentNode<{
    url: string;
    timelineItems: {
        pageInfo: {
            endCursor: string | null;
            hasNextPage: boolean;
        };
        edges: ({
            cursor: string;
            node: any;
        } | null)[] | null;
    };
}, {}, {
    fragment: "issueTimelineController_issue";
    on: "Issue";
    masked: true;
}>;
