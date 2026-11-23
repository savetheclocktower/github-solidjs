import { TextBuffer } from 'atom';
import { type BaseWindow, type OpenDialogOptions, OpenDialogReturnValue } from 'electron';
import TabGroup from '../tab-group';
interface DirectorySelectProps {
    buffer: TextBuffer;
    disabled?: boolean;
    showOpenDialog?(window: BaseWindow, options: OpenDialogOptions): Promise<OpenDialogReturnValue>;
    tabGroup: TabGroup;
}
export default function DirectorySelect(rawProps: DirectorySelectProps): import("solid-js").JSX.Element;
export {};
