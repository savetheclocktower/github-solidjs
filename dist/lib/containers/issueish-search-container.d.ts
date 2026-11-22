import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
import Search from '../models/search';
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
