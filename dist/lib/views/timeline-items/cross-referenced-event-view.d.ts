import { ResultOf } from '../../graphql/index';
export declare const CROSS_REFERENCED_EVENT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
    id: string;
    isCrossRepository: boolean;
    source: {
        __typename: "Issue";
        number: number;
        title: string;
        url: string;
        issueState: "OPEN" | "CLOSED";
        repository: {
            name: string;
            isPrivate: boolean;
            owner: {
                __typename?: "User" | undefined;
                login: string;
            } | {
                __typename?: "Organization" | undefined;
                login: string;
            };
        };
    } | {
        __typename: "PullRequest";
        number: number;
        title: string;
        url: string;
        prState: "OPEN" | "CLOSED" | "MERGED";
        repository: {
            name: string;
            isPrivate: boolean;
            owner: {
                __typename?: "User" | undefined;
                login: string;
            } | {
                __typename?: "Organization" | undefined;
                login: string;
            };
        };
    };
}, {}, {
    fragment: "crossReferencedEventView_item";
    on: "CrossReferencedEvent";
    masked: false;
}>;
type Item = ResultOf<typeof CROSS_REFERENCED_EVENT_VIEW_ITEM>;
/** One referencing issue or pull request: title, number, privacy, state. */
export default function CrossReferencedEventView(props: {
    item: Item;
}): import("solid-js").JSX.Element;
export {};
