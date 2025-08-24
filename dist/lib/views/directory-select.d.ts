import { CommandRegistry, TextBuffer } from 'atom';
import TabGroup from '../tab-group';
interface DirectorySelectProps {
    buffer: TextBuffer;
    disabled?: boolean;
    showOpenDialog?(): unknown;
    tabGroup: TabGroup;
    commands: CommandRegistry;
    currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}
export default function DirectorySelect(rawProps: DirectorySelectProps): import("solid-js").JSX.Element;
export {};
