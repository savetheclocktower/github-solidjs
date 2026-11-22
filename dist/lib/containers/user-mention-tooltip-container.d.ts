import { FragmentOf } from '../graphql/index';
export declare const USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER: import("gql.tada").TadaDocumentNode<{
    __typename?: "Organization" | undefined;
    login: string;
    avatarUrl: string;
    repositories: {
        totalCount: number;
    };
    membersWithRole: {
        totalCount: number;
    };
} | {
    __typename?: "User" | undefined;
    login: string;
    avatarUrl: string;
    repositories: {
        totalCount: number;
    };
    company: string | null;
}, {}, {
    fragment: "userMentionTooltipContainer_repositoryOwner";
    on: "RepositoryOwner";
    masked: false;
}>;
interface UserMentionTooltipContainerProps {
    repositoryOwner: FragmentOf<typeof USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER>;
}
export default function UserMentionTooltipContainer(props: UserMentionTooltipContainerProps): import("solid-js").JSX.Element;
export {};
