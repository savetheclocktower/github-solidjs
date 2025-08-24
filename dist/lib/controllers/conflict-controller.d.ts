import { TextEditor } from 'atom';
import { Source } from '../models/conflicts/source';
import Conflict from '../models/conflicts/conflict';
interface ConflictControllerProps {
    editor: TextEditor;
    conflict: Conflict;
    resolveAsSequence?(sequence: Source[]): void;
    dismiss?(): void;
}
export default function ConflictController(rawProps: ConflictControllerProps): import("solid-js").JSX.Element;
export {};
