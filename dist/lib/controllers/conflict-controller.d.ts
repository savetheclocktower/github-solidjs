import { TextEditor } from 'atom';
import Conflict from '../models/conflicts/conflict';
import { Source } from '../models/conflicts/source';
interface ConflictControllerProps {
    editor: TextEditor;
    conflict: Conflict;
    resolveAsSequence?(sequence: Source[]): void;
    dismiss?(): void;
}
export default function ConflictController(rawProps: ConflictControllerProps): import("solid-js").JSX.Element;
export {};
