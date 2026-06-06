import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
import Search from '../models/search';
export declare const CHECK_SUITES_ACCUMULATOR_COMMIT: import("gql.tada").TadaDocumentNode<{
    id: string;
    checkSuites: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: ({
            cursor: string;
            node: any;
        } | null)[] | null;
    } | null;
}, {}, {
    fragment: "checkSuitesAccumulator_commit";
    on: "Commit";
    masked: true;
}>;
interface IssueishSearchContainerProps {
    endpoint: Endpoint;
    token: string;
    limit?: number;
    search: Search;
    onOpenIssueish(issueish: Issueish): Promise<object>;
    onOpenReviews(issueish: Issueish): Promise<object>;
    onOpenSearch(search: Search): unknown;
}
export default function IssueishSearchContainer(rawProps: IssueishSearchContainerProps): import("solid-js").JSX.Element;
export {};
