import { NotificationManager, Workspace } from 'atom';
import ActionPipelineManager from './action-pipeline';
import { Confirm } from './app';
export default function manager({ confirm, notifications, workspace }: {
    confirm: Confirm;
    notifications: NotificationManager;
    workspace: Workspace;
}): ActionPipelineManager;
