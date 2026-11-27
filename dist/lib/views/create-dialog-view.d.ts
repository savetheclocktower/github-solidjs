import { TextBuffer } from 'atom';
import { GitError } from '../git-shell-out-strategy';
import { GraphQLEnum } from '../graphql/index';
import { RepositoryHomeSelectionUser } from './repository-home-selection-view';
type RepositoryVisibility = GraphQLEnum<'RepositoryVisibility'>;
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
    sourceRemoteNameBuffer: TextBuffer;
    selectedProtocol: 'https' | 'ssh';
    acceptEnabled: boolean;
    didChangeOwnerID(ownerID: string): unknown;
    didChangeVisibility(newValue: string): unknown;
    didChangeProtocol(newProtocol: 'https' | 'ssh'): unknown;
    accept(): unknown;
} & ({
    user: null;
    error?: GitError;
} | {
    user: RepositoryHomeSelectionUser;
    error?: GitError;
});
export default function CreateDialogView(props: CreateDialogViewProps): import("solid-js").JSX.Element;
export {};
