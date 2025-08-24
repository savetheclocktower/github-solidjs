import { NotificationManager, Workspace } from 'atom';
import ActionPipelineManager from './action-pipeline';
export default function manager({ confirm, notifications, workspace }: {
    confirm: typeof atom.confirm;
    notifications: NotificationManager;
    workspace: Workspace;
}): ActionPipelineManager;
