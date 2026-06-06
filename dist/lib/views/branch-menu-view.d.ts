import { CommandRegistry, NotificationManager, Workspace } from 'atom';
import Branch from '../models/branch';
import BranchSet from '../models/branch-set';
import Repository from '../models/repository';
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
