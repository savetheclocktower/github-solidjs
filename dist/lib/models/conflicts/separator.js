'use strict';

var lib_models_conflicts_markerTools = require('./marker-tools.js');

class Separator {
  constructor(editor, marker) {
    this.editor = editor;
    this.marker = marker;
  }
  getMarker() {
    return this.marker;
  }
  delete() {
    lib_models_conflicts_markerTools.deleteMarkerIn(this.getMarker(), this.editor);
  }
  isModified() {
    const currentText = this.editor.getTextInBufferRange(this.getMarker().getBufferRange());
    return !/^=======\r?\n?$/.test(currentText);
  }
}

module.exports = Separator;
