interface GithubDotcomMarkdownProps {
    class?: string;
    markdown: string;
    switchToIssueish(owner: string, name: string, number: number): Promise<void>;
    handleClickEvent?(event: MouseEvent, url: string): unknown;
    openIssueishLinkInNewTab?(url: string): Promise<object>;
    openLinkInBrowser?(url: string): unknown;
}
export declare function GithubDotcomMarkdown(rawProps: GithubDotcomMarkdownProps): import("solid-js").JSX.Element;
export {};
