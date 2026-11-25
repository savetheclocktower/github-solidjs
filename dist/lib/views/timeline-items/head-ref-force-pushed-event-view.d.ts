import { ResultOf } from '../../graphql/index';
export declare const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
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
    beforeCommit: {
        oid: string;
    } | null;
    afterCommit: {
        oid: string;
    } | null;
    createdAt: string;
}, {}, {
    fragment: "headRefForcePushedEventView_item";
    on: "HeadRefForcePushedEvent";
    masked: false;
}>;
export declare const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH: import("gql.tada").TadaDocumentNode<{
    headRefName: string;
    headRepositoryOwner: {
        __typename?: "Organization" | undefined;
        login: string;
    } | {
        __typename?: "User" | undefined;
        login: string;
    } | null;
    repository: {
        owner: {
            __typename?: "Organization" | undefined;
            login: string;
        } | {
            __typename?: "User" | undefined;
            login: string;
        };
    };
}, {}, {
    fragment: "headRefForcePushedEventView_issueish";
    on: "PullRequest";
    masked: false;
}>;
type Item = ResultOf<typeof HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM>;
export type Issueish = ResultOf<typeof HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH>;
export default function HeadRefForcePushedEventView(props: {
    item: Item;
    issueish: Issueish;
}): import("solid-js").JSX.Element;
export {};
