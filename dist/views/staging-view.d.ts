export default function StagingView(rawProps: any): import("solid-js").JSX.Element;
export namespace focus {
    export { focusStates as states };
    import firstFocus = focusStates.STAGING;
    export { firstFocus };
    import lastFocus = focusStates.STAGING;
    export { lastFocus };
}
declare namespace focusStates {
    let STAGING: symbol;
}
export {};
