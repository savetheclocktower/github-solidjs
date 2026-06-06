import { CommandRegistry, TextBuffer } from 'atom';
import { type BaseWindow } from 'electron';
import TabGroup from '../tab-group';
interface DirectorySelectProps {
    buffer: TextBuffer;
    disabled?: boolean;
    showOpenDialog?(): unknown;
    tabGroup: TabGroup;
    commands: CommandRegistry;
    currentWindow: BaseWindow;
}
export default function DirectorySelect(rawProps: DirectorySelectProps): import("solid-js").JSX.Element;
export {};
