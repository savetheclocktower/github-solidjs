import { CommandRegistry, NotificationManager, Workspace } from 'atom';
import Repository from '../models/repository';
import BranchSet from '../models/branch-set';
import Branch from '../models/branch';
interface BranchMenuViewProps {
    commands: CommandRegistry;
    notificationManager: NotificationManager;
    workspace: Workspace;
    repository?: Repository;
    branches: BranchSet;
    currentBranch: Branch;
    checkout(branchName: string, options: unknown): unknown;
}
export default function BranchMenuView(rawProps: BranchMenuViewProps): import("solid-js").JSX.Element;
export {};
