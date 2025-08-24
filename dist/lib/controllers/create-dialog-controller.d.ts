import { CommandRegistry, Config, Workspace } from 'atom';
import { GitError } from '../git-shell-out-strategy';
interface BareCreateDialogControllerProps {
    user: {
        id: string;
    };
    request: {
        getParams(): Record<string, string>;
        accept(): unknown;
    };
    error?: GitError;
    isLoading: boolean;
    inProgress: boolean;
    commands: CommandRegistry;
    config: Config;
    workspace: Workspace;
    currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}
export declare function BareCreateDialogController(props: BareCreateDialogControllerProps): import("solid-js").JSX.Element;
export {};
