import { KeymapManager } from 'atom';
interface KeystrokeProps {
    keymaps: KeymapManager;
    command: string;
    target: HTMLElement;
}
export default function Keystroke(props: KeystrokeProps): import("solid-js").JSX.Element;
export {};
