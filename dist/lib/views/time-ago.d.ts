import { type JSX } from 'solid-js';
interface TimeAgoProps {
    type: string | (() => JSX.Element);
    time: string | Date;
    title: string;
    displayStyle: 'short' | 'long';
    class?: string;
}
export default function TimeAgo(rawProps: TimeAgoProps): JSX.Element;
export {};
