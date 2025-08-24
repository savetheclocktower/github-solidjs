interface ChangedFilesCountViewProps {
    changedFilesCount: number;
    mergeConflictsPresent?: boolean;
    didClick(): unknown;
}
export default function ChangedFilesCountView(rawProps: ChangedFilesCountViewProps): import("solid-js").JSX.Element;
export {};
