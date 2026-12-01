import { Owner } from 'solid-js';
export declare const USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER: import("gql.tada").TadaDocumentNode<{
    __typename?: "User" | undefined;
    login: string;
    avatarUrl: string;
    repositories: {
        totalCount: number;
    };
    company: string | null;
} | {
    __typename?: "Organization" | undefined;
    login: string;
    avatarUrl: string;
    repositories: {
        totalCount: number;
    };
    membersWithRole: {
        totalCount: number;
    };
}, {}, {
    fragment: "userMentionTooltipContainer_repositoryOwner";
    on: "RepositoryOwner";
    masked: false;
}>;
export default class UserMentionTooltipItem {
    username: string;
    private owner;
    private _element;
    private disposeView;
    /**
     * @param owner The reactive owner of the component that shows this tooltip
     *   (`getOwner()` there). The tooltip renders in its own root, outside that
     *   component's tree, so it needs the owner to see its contexts (query
     *   client, GitHub client, Atom services).
     */
    constructor(username: string, owner: Owner | null);
    getElement(): HTMLDivElement;
    get element(): HTMLDivElement;
    destroy(): void;
}
