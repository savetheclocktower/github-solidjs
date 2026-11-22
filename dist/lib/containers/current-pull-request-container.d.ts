import { Workspace } from 'atom';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
interface CurrentPullRequestContainerProps {
    repository: any;
    endpoint: Endpoint;
    token: string;
    limit?: number;
    workspace?: Workspace;
    workingDirectory?: string;
    remote: AbstractRemote;
    remotes: RemoteSet;
    branches: BranchSet;
    aheadCount?: number;
    pushInProgress: boolean;
    onOpenIssueish(issueish: Issueish): Promise<object>;
    onOpenReviews(issueish: Issueish): Promise<object>;
    onCreatePr(): unknown;
}
export default function CurrentPullRequestContainer(rawProps: CurrentPullRequestContainerProps): import("solid-js").JSX.Element;
export {};
