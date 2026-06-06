import { Workspace } from 'atom';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import { Token } from '../models/github-login-model';
import Refresher from '../models/refresher';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
export type GithubRepository = {
    id: string;
    defaultBranchRef: {
        prefix: string;
        name: string;
    };
};
export interface RemoteContainerProps {
    endpoint: Endpoint;
    token: Token;
    refresher: Refresher;
    pushInProgress: boolean;
    workingDirectory?: string;
    workspace: Workspace;
    remote: AbstractRemote;
    remotes: RemoteSet;
    branches: BranchSet;
    aheadCount?: number;
    handleLogin(token: Token): void;
    handleLogout(): unknown;
    onPushBranch(): unknown;
}
export default function RemoteContainer(props: RemoteContainerProps): import("solid-js").JSX.Element;
