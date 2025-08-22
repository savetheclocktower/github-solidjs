import Commit from '../models/commit';
import { CommandRegistry, Workspace } from 'atom';
import Repository from '../models/repository';
interface RecentCommitsControllerProps {
    commits: Commit[];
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
