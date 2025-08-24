import TabGroup from '../tab-group';
import { CommandRegistry, TextBuffer } from 'atom';
interface RemoteConfigurationViewProps {
    tabGroup: TabGroup;
    currentProtocol: 'https' | 'ssh';
    sourceRemoteBuffer: TextBuffer;
    didChangeProtocol(newValue: string): unknown;
    commands: CommandRegistry;
}
export default function RemoteConfigurationView(props: RemoteConfigurationViewProps): import("solid-js").JSX.Element;
export {};
