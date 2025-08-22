import { JSX } from 'solid-js';
interface FilePatchMetaViewProps {
    title: string;
    actionIcon: string;
    actionText: string;
    action(): unknown;
    children: JSX.Element;
    itemType: string;
}
export default function FilePatchMetaView(props: FilePatchMetaViewProps): JSX.Element;
export {};
