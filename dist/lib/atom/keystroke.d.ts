import { KeymapManager, TextEditorElement } from 'atom';
interface KeystrokeProps {
    keymaps: KeymapManager;
    command: string;
    target?: HTMLElement | TextEditorElement;
}
export default function Keystroke(props: KeystrokeProps): import("solid-js").JSX.Element;
export {};
