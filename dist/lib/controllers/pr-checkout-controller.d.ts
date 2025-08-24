import EnableableOperation from '../models/enableable-operation';
import { JSX } from 'solid-js';
import Repository from '../models/repository';
import BranchSet from '../models/branch-set';
import RemoteSet from '../models/remote-set';
type CheckoutStateName = 'hidden' | 'disabled' | 'busy' | 'current';
type CheckoutStateCases<T> = (Partial<Record<CheckoutStateName, T>> & {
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
interface BarePullRequestCheckoutControllerProps {
    repository: {
        name: string;
        owner: {
            login: string;
        };
    };
    pullRequest: {
        number: number;
        headRefName: string;
        headRepository: {
            name: string;
            url: string;
            sshUrl: string;
            owner: {
                login: string;
            };
        };
    };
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
export default function BarePullRequestCheckoutController(props: BarePullRequestCheckoutControllerProps): JSX.Element;
export {};
