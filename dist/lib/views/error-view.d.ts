interface ErrorViewProps {
    title?: string;
    descriptions?: string[];
    preformatted?: boolean;
    retry?(): unknown;
    logout?(): unknown;
}
export default function ErrorView(rawProps: ErrorViewProps): import("solid-js").JSX.Element;
export {};
