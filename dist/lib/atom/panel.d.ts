import type { Panel, Workspace } from 'atom';
import { Disposable } from 'atom';
import { JSX } from 'solid-js';
type PanelLocation = 'top' | 'bottom' | 'left' | 'right' | 'header' | 'footer' | 'modal';
type AddPanelOptions<T> = {
    item: T;
    visible?: boolean | undefined;
    priority?: number | undefined;
};
interface PanelProps {
    workspace: Workspace;
    location: PanelLocation;
    options?: AddPanelOptions<unknown>;
    onDidClosePanel?(panel: Panel): Disposable;
    children: JSX.Element;
}
export default function Panel(rawProps: PanelProps): JSX.Element;
export {};
