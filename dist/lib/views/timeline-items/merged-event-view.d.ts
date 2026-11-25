import { ResultOf } from '../../graphql/index';
export declare const MERGED_EVENT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
    actor: {
        __typename?: "Bot" | undefined;
        avatarUrl: string;
        login: string;
    } | {
        __typename?: "Mannequin" | undefined;
        avatarUrl: string;
        login: string;
    } | {
        __typename?: "Organization" | undefined;
        avatarUrl: string;
        login: string;
    } | {
        __typename?: "User" | undefined;
        avatarUrl: string;
        login: string;
    } | {
        __typename?: "EnterpriseUserAccount" | undefined;
        avatarUrl: string;
        login: string;
    } | null;
    commit: {
        oid: string;
    } | null;
    mergeRefName: string;
    createdAt: string;
}, {}, {
    fragment: "mergedEventView_item";
    on: "MergedEvent";
    masked: false;
}>;
export default function MergedEventView(props: {
    item: ResultOf<typeof MERGED_EVENT_VIEW_ITEM>;
}): import("solid-js").JSX.Element;
