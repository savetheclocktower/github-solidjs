import { CommandRegistry, Config, TextBuffer, Workspace } from "atom";
import { GitError } from "../git-shell-out-strategy";
interface CreateDialogViewProps {
    user: {
        id: string;
    };
    request: {
        identifier: 'create' | 'publish';
        getParams(): Record<string, string>;
        cancel(): unknown;
    };
    error?: GitError;
    isLoading: boolean;
    inProgress: boolean;
    selectedOwnerID: string;
    selectedVisibility: 'PUBLIC' | 'PRIVATE';
    repoName: TextBuffer;
    localPath: TextBuffer;
    sourceRemoteName: TextBuffer;
    selectedProtocol: 'https' | 'ssh';
    acceptEnabled: boolean;
    didChangeOwnerID(): unknown;
    didChangeVisibility(newValue: string): unknown;
    didChangeProtocol(): unknown;
    accept(): unknown;
    commands: CommandRegistry;
    config: Config;
    workspace: Workspace;
    currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}
export default function CreateDialogView(props: CreateDialogViewProps): import("solid-js").JSX.Element;
export {};
