import { CommandRegistry, Workspace } from 'atom';
import { JSX } from 'solid-js';
import { GitError } from '../git-shell-out-strategy';
import TabGroup from '../tab-group';
interface DialogViewProps {
    prompt?: string;
    progressMessage?: string;
    acceptEnabled?: boolean;
    acceptClassName?: string;
    acceptText?: string;
    accept(): unknown;
    cancel(): unknown;
    tabGroup: TabGroup;
    inProgress: boolean;
    error?: GitError;
    commands: CommandRegistry;
    workspace: Workspace;
    children: JSX.Element;
}
export default function DialogView(rawProps: DialogViewProps): JSX.Element;
export {};
