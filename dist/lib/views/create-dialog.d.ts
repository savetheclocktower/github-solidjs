import { Client } from '@urql/core';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import { AcceptProps } from '../controllers/create-dialog-controller';
import { CreateDialogParams, PublishDialogParams } from '../controllers/dialogs-controller';
import { GitError } from '../git-shell-out-strategy';
export declare function createRepository({ ownerID, name, visibility, localPath, protocol, sourceRemoteName }: CreateDialogParams, { clone, client }: {
    clone: (remoteUrl: string, projectPath: string, sourceRemoteName?: string) => Promise<void>;
    client: Client;
}): Promise<void>;
export declare function publishRepository({ ownerID, name, visibility, protocol, sourceRemoteName }: PublishDialogParams, { repository, client, token }: {
    repository: Repository;
    client: Client;
    token: string;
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
}
export default function CreateDialog(props: CreateDialogProps): import("solid-js").JSX.Element;
export {};
