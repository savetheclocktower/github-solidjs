import { JSX } from 'solid-js/jsx-runtime';
type IssueishLinkProps = {
    url: string;
    children?: JSX.Element;
} & JSX.AnchorHTMLAttributes<HTMLAnchorElement>;
export default function IssueishLink(props: IssueishLinkProps): JSX.Element;
export declare function handleClickEvent(event: MouseEvent, url: string): Promise<void> | Promise<import("atom").PaneItem> | null;
export declare function openIssueishLinkInNewTab(url: string, options?: {
    activate?: boolean;
}): Promise<import("atom").PaneItem> | null;
export declare function openLinkInBrowser(uri: string): Promise<void>;
export declare function getDataFromGithubUrl(githubUrl: string): {
    hostname: string | null;
    repoOwner: string;
    repoName: string;
    type: string;
    issueishNumber: number;
};
export {};
