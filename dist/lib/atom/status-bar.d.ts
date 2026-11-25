import type { StatusBar } from 'atom/status-bar';
import { JSX } from 'solid-js';
interface StatusBarProps {
    statusBar?: StatusBar;
    onConsumeStatusBar: (statusBar: StatusBar) => unknown;
    class?: string;
    children: JSX.Element;
    position?: 'left' | 'right';
    priority?: number;
}
export default function StatusBar(rawProps: StatusBarProps): JSX.Element;
export {};
