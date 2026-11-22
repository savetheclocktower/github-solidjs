import { RepositoryVisibility } from '@octokit/graphql-schema';
import { CommandRegistry, Config, Workspace } from 'atom';
import type { BaseWindow } from 'electron';
import { GitError } from '../git-shell-out-strategy';
import type { RepositoryHomeSelectionUser } from '../views/repository-home-selection-view';
export type AcceptProps = {
    ownerID: string;
    name: string;
    visibility: RepositoryVisibility;
    localPath: string;
    sourceRemoteName: string;
    protocol: 'https' | 'ssh';
};
type CreateDialogControllerProps = {
    request: {
        identifier: 'create' | 'publish';
        getParams(): Record<string, string>;
        cancel(): unknown;
        accept(props: AcceptProps): unknown;
    };
    isLoading: boolean;
    inProgress: boolean;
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
export default function CreateDialogController(props: CreateDialogControllerProps): import("solid-js").JSX.Element;
export {};
