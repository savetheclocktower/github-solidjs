import { TextBuffer } from 'atom';
import TabGroup from '../tab-group';
interface DirectorySelectProps {
    buffer: TextBuffer;
    disabled?: boolean;
    showOpenDialog?(): unknown;
    tabGroup: TabGroup;
}
export default function DirectorySelect(rawProps: DirectorySelectProps): import("solid-js").JSX.Element;
export {};
