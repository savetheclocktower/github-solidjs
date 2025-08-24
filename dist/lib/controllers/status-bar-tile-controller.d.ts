import { CommandRegistry, NotificationManager, TooltipManager, Workspace } from 'atom';
import Repository from '../models/repository';
interface StatusBarTileControllerProps {
    commands: CommandRegistry;
    notificationManager: NotificationManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    confirm: typeof atom.confirm;
    repository: Repository;
    toggleGitTab?(): unknown;
    toggleGithubTab?(): unknown;
}
export default function StatusBarTileController(rawProps: StatusBarTileControllerProps): import("solid-js").JSX.Element;
export {};
