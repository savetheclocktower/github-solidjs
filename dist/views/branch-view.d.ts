import { Ref } from 'solid-js';
import Branch from '../models/branch';
interface BranchViewProps {
    currentBranch: Branch;
    refRoot: Ref<HTMLDivElement>;
}
export default function BranchView(rawProps: BranchViewProps): import("solid-js").JSX.Element;
export {};
