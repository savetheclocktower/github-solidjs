import { DisplayMarker, TextEditor } from 'atom';
export default class Separator {
    editor: TextEditor;
    marker: DisplayMarker;
    constructor(editor: TextEditor, marker: DisplayMarker);
    getMarker(): DisplayMarker;
    delete(): void;
    isModified(): boolean;
}
