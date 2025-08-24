import { Ref } from 'solid-js';
import { AbstractBranch } from '../models/branch';
interface BranchViewProps {
    currentBranch: AbstractBranch;
    refRoot: Ref<HTMLDivElement>;
}
export default function BranchView(rawProps: BranchViewProps): import("solid-js").JSX.Element;
export {};
