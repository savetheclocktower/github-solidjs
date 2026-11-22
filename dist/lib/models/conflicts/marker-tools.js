'use strict';

/**
 * Public: Utility function for `Conflict` components to delete a
 * `DisplayMarker`.
 */
function deleteMarkerIn(marker, editor) {
  editor.setTextInBufferRange(marker.getBufferRange(), '');
  marker.destroy();
}

exports.deleteMarkerIn = deleteMarkerIn;
