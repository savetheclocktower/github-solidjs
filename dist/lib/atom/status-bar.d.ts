import { JSX } from 'solid-js';
import type { StatusBar } from 'atom/status-bar';
interface StatusBarProps {
    statusBar: StatusBar;
    onConsumeStatusBar: (statusBar: StatusBar) => unknown;
    class?: string;
    children: JSX.Element;
}
export default function StatusBar(rawProps: StatusBarProps): JSX.Element;
export {};
