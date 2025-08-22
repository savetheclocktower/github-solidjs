import { StatusContextName } from '../models/build-status';
interface BarePrStatusContextViewProps {
    context: {
        context: string;
        state: StatusContextName;
        description?: string;
        targetUrl?: string;
    };
}
export declare function BarePrStatusContextView(props: BarePrStatusContextViewProps): import("solid-js").JSX.Element;
export {};
