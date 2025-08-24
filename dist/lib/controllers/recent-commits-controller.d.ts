import { CommandRegistry, Workspace } from 'atom';
import { AbstractCommit } from '../models/commit';
import Repository from '../models/repository';
interface RecentCommitsControllerProps {
    commits: AbstractCommit[];
    isLoading: boolean;
    repository: Repository;
    commands: CommandRegistry;
    workspace: Workspace;
    undoLastCommit(): unknown;
}
declare function RecentCommitsController(props: RecentCommitsControllerProps): import("solid-js").JSX.Element;
declare namespace RecentCommitsController {
    var focus: {
        RECENT_COMMIT: symbol;
    };
}
export default RecentCommitsController;
