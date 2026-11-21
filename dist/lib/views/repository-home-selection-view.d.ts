import { CommandRegistry, TextBuffer } from 'atom';
import { ResultOf } from '../graphql/index';
import TabGroup from '../tab-group';
export declare const PAGE_SIZE = 50;
export declare const REPOSITORY_HOME_SELECTION_VIEW_USER: import("gql.tada").TadaDocumentNode<{
    id: string;
    login: string;
    avatarUrl: string;
    organizations: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: ({
            cursor: string;
            node: {
                id: string;
                login: string;
                avatarUrl: string;
                viewerCanCreateRepositories: boolean;
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "repositoryHomeSelectionView_user";
    on: "User";
    masked: false;
}>;
/** A user, with the first page of their organizations. */
export type RepositoryHomeSelectionUser = ResultOf<typeof REPOSITORY_HOME_SELECTION_VIEW_USER>;
interface RepositoryHomeSelectionViewProps {
    user?: RepositoryHomeSelectionUser;
    nameBuffer: TextBuffer;
    isLoading: boolean;
    selectedOwnerID: string;
    tabGroup: TabGroup;
    autofocusOwner?: boolean;
    autofocusName?: boolean;
    didChangeOwnerID(ownerID: string): unknown;
    commands: CommandRegistry;
}
export default function RepositoryHomeSelectionView(rawProps: RepositoryHomeSelectionViewProps): import("solid-js").JSX.Element;
export {};
