declare function GithubTabItemView(props: any): import("solid-js").JSX.Element;
declare const GithubTabItem: {
    URI_PATTERN: string;
    buildURI(): string;
    View: typeof GithubTabItemView;
};
export default GithubTabItem;
