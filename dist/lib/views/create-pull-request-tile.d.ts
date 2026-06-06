import { Repository as GithubRepository } from '@octokit/graphql-schema';
import BranchSet from '../models/branch-set';
import { AbstractRemote } from '../models/remote';
interface CreatePullRequestTileProps {
    repository?: GithubRepository;
    remote: AbstractRemote;
    branches: BranchSet;
    aheadCount?: number;
    pushInProgress: boolean;
    onCreatePr(): void;
}
export default function CreatePullRequestTile(props: CreatePullRequestTileProps): import("solid-js").JSX.Element;
export {};
