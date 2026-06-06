interface QueryErrorTileProps {
    error: {
        response?: {
            status: number;
        };
        responseText?: string;
        network?: boolean;
        errors?: Array<{
            message: string;
        }>;
    };
}
export default function QueryErrorTile(props: QueryErrorTileProps): import("solid-js").JSX.Element;
export {};
