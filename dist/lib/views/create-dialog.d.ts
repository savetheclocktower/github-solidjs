import Repository from '../models/repository';
import GithubLoginModel from '../models/github-login-model';
import { CommandRegistry, Config, Workspace } from 'atom';
import { CreateDialogParams, PublishDialogParams } from '../controllers/dialogs-controller';
import { GitError } from '../git-shell-out-strategy';
export declare function createRepository({ ownerID, name, visibility, localPath, protocol, sourceRemoteName }: CreateDialogParams, { clone, relayEnvironment }: {
    clone: (remoteUrl: string, projectPath: string, sourceRemoteName?: string) => Promise<void>;
    relayEnvironment: any;
}): Promise<void>;
export declare function publishRepository({ ownerID, name, visibility, protocol, sourceRemoteName }: PublishDialogParams, { repository, relayEnvironment }: {
    repository: Repository;
    relayEnvironment: any;
}): Promise<void>;
interface CreateDialogProps {
    loginModel: GithubLoginModel;
    request: unknown;
    error?: GitError;
    inProgress: boolean;
    config: Config;
    commands: CommandRegistry;
    workspace: Workspace;
    currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}
export default function CreateDialog(props: CreateDialogProps): import("solid-js").JSX.Element;
export {};
