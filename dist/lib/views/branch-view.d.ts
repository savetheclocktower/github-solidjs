import { type Ref } from 'solid-js';
import { AbstractBranch } from '../models/branch';
interface BranchViewProps {
    currentBranch: AbstractBranch;
    ref?: Ref<HTMLDivElement>;
}
export default function BranchView(props: BranchViewProps): import("solid-js").JSX.Element;
export {};
