import { CommandRegistry, Config, Workspace } from 'atom';
import type { BaseWindow } from 'electron';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import { AcceptProps } from '../controllers/create-dialog-controller';
import { CreateDialogParams, PublishDialogParams } from '../controllers/dialogs-controller';
import { GitError } from '../git-shell-out-strategy';
export declare function createRepository({ ownerID, name, visibility, localPath, protocol, sourceRemoteName }: CreateDialogParams, { clone }: {
    clone: (remoteUrl: string, projectPath: string, sourceRemoteName?: string) => Promise<void>;
}): Promise<void>;
export declare function publishRepository({ ownerID, name, visibility, protocol, sourceRemoteName }: PublishDialogParams, { repository }: {
    repository: Repository;
}): Promise<void>;
interface CreateDialogProps {
    loginModel: GithubLoginModel;
    request: {
        identifier: 'create' | 'publish';
        getParams(): Record<string, string>;
        cancel(): unknown;
        accept(props: AcceptProps): unknown;
    };
    error?: GitError;
    inProgress: boolean;
    config: Config;
    commands: CommandRegistry;
    workspace: Workspace;
    currentWindow: BaseWindow;
}
export default function CreateDialog(props: CreateDialogProps): import("solid-js").JSX.Element;
export {};
