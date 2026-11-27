import { GitError } from '../git-shell-out-strategy';
import { GraphQLEnum } from '../graphql/index';
import type { RepositoryHomeSelectionUser } from '../views/repository-home-selection-view';
type RepositoryVisibility = GraphQLEnum<'RepositoryVisibility'>;
export type AcceptProps = {
    ownerID: string;
    name: string;
    visibility: RepositoryVisibility;
    localPath: string;
    sourceRemoteName: string;
    protocol: 'https' | 'ssh';
};
export type CreateDialogControllerProps = {
    request: {
        identifier: 'create' | 'publish';
        getParams(): Record<string, string>;
        cancel(): unknown;
        accept(props: AcceptProps): unknown;
    };
    isLoading: boolean;
    inProgress: boolean;
} & ({
    user: null;
    error?: GitError;
} | {
    user: RepositoryHomeSelectionUser;
    error?: GitError;
});
export default function CreateDialogController(props: CreateDialogControllerProps): import("solid-js").JSX.Element;
export {};
