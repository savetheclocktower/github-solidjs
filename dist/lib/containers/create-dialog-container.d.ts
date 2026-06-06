import { CommandRegistry, Config, Workspace } from 'atom';
import type { BaseWindow } from 'electron';
import GithubLoginModel from '../models/github-login-model';
import { AcceptProps } from '../controllers/create-dialog-controller';
import { GitError } from '../git-shell-out-strategy';
interface CreateDialogContainerProps {
    loginModel: GithubLoginModel;
    request: {
        identifier: 'create' | 'publish';
        getParams(): Record<string, string>;
        cancel(): unknown;
        accept(props: AcceptProps): unknown;
    };
    error?: GitError;
    inProgress: boolean;
    commands: CommandRegistry;
    config: Config;
    workspace: Workspace;
    currentWindow: BaseWindow;
}
export default function CreateDialogContainer(props: CreateDialogContainerProps): import("solid-js").JSX.Element;
export {};
