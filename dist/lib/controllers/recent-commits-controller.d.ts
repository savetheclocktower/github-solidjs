import { AbstractCommit } from '../models/commit';
import Repository from '../models/repository';
interface RecentCommitsControllerProps {
    commits: AbstractCommit[];
    isLoading: boolean;
    repository: Repository;
    undoLastCommit(): unknown;
}
export default function RecentCommitsController(props: RecentCommitsControllerProps): import("solid-js").JSX.Element;
export {};
