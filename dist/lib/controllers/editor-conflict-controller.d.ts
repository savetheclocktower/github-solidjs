import { TextEditor } from 'atom';
import ResolutionProgress from '../models/conflicts/resolution-progress';
interface EditorConflictControllerProps {
    editor: TextEditor;
    resolutionProgress: ResolutionProgress;
    isRebase: boolean;
    refreshResolutionProgress(filePath?: string): void;
}
export default function EditorConflictController(props: EditorConflictControllerProps): import("solid-js").JSX.Element;
export {};
