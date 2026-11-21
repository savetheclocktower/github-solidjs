import { RepositoryVisibility } from '@octokit/graphql-schema';
import { CommandRegistry, Config, TextBuffer, Workspace } from 'atom';
import type { BaseWindow } from 'electron';
import { GitError } from '../git-shell-out-strategy';
import { RepositoryHomeSelectionUser } from './repository-home-selection-view';
type CreateDialogViewProps = {
    request: {
        identifier: 'create' | 'publish';
        getParams(): Record<string, string>;
        cancel(): unknown;
    };
    isLoading: boolean;
    inProgress: boolean;
    selectedOwnerID: string;
    selectedVisibility: RepositoryVisibility;
    repoName: TextBuffer;
    localPath: TextBuffer;
    sourceRemoteName: TextBuffer;
    selectedProtocol: 'https' | 'ssh';
    acceptEnabled: boolean;
    didChangeOwnerID(ownerID: string): unknown;
    didChangeVisibility(newValue: string): unknown;
    didChangeProtocol(newProtocol: 'https' | 'ssh'): unknown;
    accept(): unknown;
    commands: CommandRegistry;
    config: Config;
    workspace: Workspace;
    currentWindow: BaseWindow;
} & ({
    user: null;
    error: GitError;
} | {
    user: RepositoryHomeSelectionUser;
    error?: GitError;
});
export default function CreateDialogView(props: CreateDialogViewProps): import("solid-js").JSX.Element;
export {};
