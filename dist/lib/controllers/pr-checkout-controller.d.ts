import { JSX } from 'solid-js';
import BranchSet from '../models/branch-set';
import EnableableOperation from '../models/enableable-operation';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import { FragmentOf } from '../graphql/index';
export declare const PR_CHECKOUT_CONTROLLER_REPOSITORY: import("gql.tada").TadaDocumentNode<{
    name: string;
    owner: {
        __typename?: "User" | undefined;
        login: string;
    } | {
        __typename?: "Organization" | undefined;
        login: string;
    };
}, {}, {
    fragment: "prCheckoutController_repository";
    on: "Repository";
    masked: false;
}>;
export declare const PR_CHECKOUT_CONTROLLER_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    number: number;
    headRefName: string;
    headRepository: {
        name: string;
        url: string;
        sshUrl: string;
        owner: {
            __typename?: "User" | undefined;
            login: string;
        } | {
            __typename?: "Organization" | undefined;
            login: string;
        };
    } | null;
}, {}, {
    fragment: "prCheckoutController_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
type CheckoutStateName = 'hidden' | 'disabled' | 'busy' | 'current';
type CheckoutStateCases<T> = // Either some of the states along with a fallback `default` case…
(Partial<Record<CheckoutStateName, T>> & {
    default: T;
}) | (Record<CheckoutStateName, T> & {
    default?: T;
});
declare class CheckoutState {
    name: CheckoutStateName;
    constructor(name: CheckoutStateName);
    when<T = unknown>(cases: CheckoutStateCases<T>): T | undefined;
}
export declare const CHECKOUT_STATES: Record<Uppercase<CheckoutStateName>, CheckoutState>;
interface PullRequestCheckoutControllerProps {
    pullRequest: FragmentOf<typeof PR_CHECKOUT_CONTROLLER_PULL_REQUEST>;
    repository: FragmentOf<typeof PR_CHECKOUT_CONTROLLER_REPOSITORY>;
    localRepository: Repository;
    isAbsent: boolean;
    isLoading: boolean;
    isPresent: boolean;
    isMerging: boolean;
    isRebasing: boolean;
    branches: BranchSet;
    remotes: RemoteSet;
    children: (op: EnableableOperation) => JSX.Element;
}
export default function PullRequestCheckoutController(props: PullRequestCheckoutControllerProps): JSX.Element;
export {};
