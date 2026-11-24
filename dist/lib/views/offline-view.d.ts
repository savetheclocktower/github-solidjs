interface OfflineViewProps {
    retry(): unknown;
}
/**
 * Shown when a request fails because there's no network connection. Retries
 * automatically when the browser reports that it's back online.
 */
export default function OfflineView(props: OfflineViewProps): import("solid-js").JSX.Element;
export {};
