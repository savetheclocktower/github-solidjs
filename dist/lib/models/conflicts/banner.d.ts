import { DisplayMarker, TextEditor } from 'atom';
export default class Banner {
    editor: TextEditor;
    marker: DisplayMarker;
    description: string;
    originalText: string;
    constructor(editor: TextEditor, marker: DisplayMarker, description: string, originalText: string);
    getMarker(): DisplayMarker;
    getRange(): import("atom").Range;
    isModified(): boolean;
    revert(): void;
    delete(): void;
}
