declare function RecentCommitsView(props: any): import("solid-js").JSX.Element;
declare namespace RecentCommitsView {
    export namespace focus {
        let RECENT_COMMIT: symbol;
    }
    import firstFocus = RECENT_COMMIT;
    export { firstFocus };
    import lastFocus = RECENT_COMMIT;
    export { lastFocus };
}
export default RecentCommitsView;
export namespace focus {
    import firstFocus_1 = RECENT_COMMIT;
    export { firstFocus_1 as firstFocus };
    import lastFocus_1 = RECENT_COMMIT;
    export { lastFocus_1 as lastFocus };
}
