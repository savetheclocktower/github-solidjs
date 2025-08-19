import { DisplayMarker, TextEditor } from "atom";

/**
 * Public: Utility function for `Conflict` components to delete a
 * `DisplayMarker`.
 */
export function deleteMarkerIn(marker: DisplayMarker, editor: TextEditor) {
  editor.setTextInBufferRange(marker.getBufferRange(), '');
  marker.destroy();
}
