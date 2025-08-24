import GithubLoginModel from '../models/github-login-model';
import { CommandRegistry, Config, Workspace } from 'atom';
import { GitError } from '../git-shell-out-strategy';
interface CreateDialogContainerProps {
    loginModel: GithubLoginModel;
    request: unknown;
    error?: GitError;
    inProgress: boolean;
    commands: CommandRegistry;
    config: Config;
    workspace: Workspace;
    currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}
export default function CreateDialogContainer(props: CreateDialogContainerProps): import("solid-js").JSX.Element;
export {};
