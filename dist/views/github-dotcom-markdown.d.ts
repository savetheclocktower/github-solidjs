interface GithubDotcomMarkdownProps {
    class?: string;
    markdown: string;
    switchToIssueish(owner: string, name: string, issueishNumber: string): unknown;
    handleClickEvent?(event: MouseEvent, url: string): unknown;
    openIssueishLinkInNewTab?(url: string): unknown;
    openLinkInBrowser?(url: string): unknown;
}
export declare function GithubDotcomMarkdown(rawProps: GithubDotcomMarkdownProps): import("solid-js").JSX.Element;
export {};
