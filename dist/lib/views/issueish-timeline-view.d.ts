import { Issueish } from './timeline-items/head-ref-force-pushed-event-view';
type TimelineEdge = {
    cursor: string;
    node: {
        __typename: string;
    } | null;
};
interface IssueishTimelineViewProps {
    edges: TimelineEdge[];
    /** The pull request or issue; some items need it (e.g. force pushes). */
    issueish: Issueish | null;
    hasMore: boolean;
    isLoadingMore: boolean;
    loadMore(): void;
    switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
    onBranch?: boolean;
    openCommit?(params: {
        sha: string;
    }): unknown;
    openReviews?(): unknown;
}
export default function IssueishTimelineView(props: IssueishTimelineViewProps): import("solid-js").JSX.Element;
export {};
