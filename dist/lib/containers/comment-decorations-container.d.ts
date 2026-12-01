import BranchSet from '../models/branch-set';
import GithubLoginModel from '../models/github-login-model';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import { ResultOf } from '../graphql/index';
interface CommentDecorationsContainerProps {
    localRepository: Repository;
    loginModel: GithubLoginModel;
}
export interface CommentDecorationsContainerData {
    branches: BranchSet;
    remotes: RemoteSet;
    currentRemote: AbstractRemote;
    /** Asserted so that we can filter out `null`s. */
    workingDirectoryPath: string;
}
export default function CommentDecorationsContainer(props: CommentDecorationsContainerProps): import("solid-js").JSX.Element;
declare const QUERY: import("gql.tada").TadaDocumentNode<{
    repository: {
        ref: {
            associatedPullRequests: {
                nodes: ({
                    id: string;
                    url: string;
                    number: number;
                    headRefOid: string;
                    headRefName: string;
                    headRepository: {
                        name: string;
                        owner: {
                            __typename?: "User" | undefined;
                            login: string;
                        } | {
                            __typename?: "Organization" | undefined;
                            login: string;
                        };
                    } | null;
                    repository: {
                        name: string;
                        owner: {
                            __typename?: "User" | undefined;
                            login: string;
                        } | {
                            __typename?: "Organization" | undefined;
                            login: string;
                        };
                    };
                } | null)[] | null;
            };
        } | null;
    } | null;
}, {
    headRef: string;
    headName: string;
    headOwner: string;
}, void>;
type QueryResult = ResultOf<typeof QUERY>;
/** The pull request associated with the head branch, as the query returns it. */
export type AssociatedPullRequest = NonNullable<NonNullable<NonNullable<NonNullable<QueryResult['repository']>['ref']>['associatedPullRequests']['nodes']>[number]>;
export {};
