import { AbstractBranch } from '../models/branch';
import BranchSet from '../models/branch-set';
interface BranchMenuViewProps {
    branches: BranchSet;
    currentBranch: AbstractBranch;
    checkout?(branchName: string, options: unknown): unknown;
}
export default function BranchMenuView(props: BranchMenuViewProps): import("solid-js").JSX.Element;
export {};
