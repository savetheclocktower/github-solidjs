import { Workspace } from 'atom';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import { GithubRepository } from '../containers/remote-container';
interface IssueishSearchesControllerProps {
    repository: GithubRepository;
    endpoint: Endpoint;
    token: string;
    workspace: Workspace;
    workingDirectory?: string;
    remote: AbstractRemote;
    remotes: RemoteSet;
    branches: BranchSet;
    aheadCount?: number;
    pushInProgress: boolean;
    onCreatePr(): void;
}
export default function IssueishSearchesController(props: IssueishSearchesControllerProps): import("solid-js").JSX.Element;
export {};
