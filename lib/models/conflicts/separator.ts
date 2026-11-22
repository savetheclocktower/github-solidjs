import { DisplayMarker, TextEditor } from 'atom';

import { deleteMarkerIn } from './marker-tools';

export default class Separator {
  editor: TextEditor;
  marker: DisplayMarker;

  constructor(editor: TextEditor, marker: DisplayMarker) {
    this.editor = editor;
    this.marker = marker;
  }

  getMarker() {
    return this.marker;
  }

  delete() {
    deleteMarkerIn(this.getMarker(), this.editor);
  }

  isModified() {
    const currentText = this.editor.getTextInBufferRange(
      this.getMarker().getBufferRange()
    );
    return !/^=======\r?\n?$/.test(currentText);
  }
}
