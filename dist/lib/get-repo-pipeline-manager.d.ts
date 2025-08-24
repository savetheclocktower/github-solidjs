import { Workspace, notifications } from 'atom';
import ActionPipelineManager from './action-pipeline';
export default function manager({ confirm, notifications, workspace }: {
    confirm: (...args: unknown[]) => number | boolean;
    notifications: notifications;
    workspace: Workspace;
}): ActionPipelineManager;
