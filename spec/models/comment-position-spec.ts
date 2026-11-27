import { DEFAULT_TRANSLATION_FUNCTIONS } from '../../lib/models/comment-position';
import { assert, dedentJs } from '../helpers';

// These run the real `@pulsar-edit/whats-my-line` functions, which also
// checks that its native dependency (`@pulsar-edit/superstring`) loads in
// Pulsar's Electron.
describe('comment position translation functions', () => {
  // Two lines added above a three-line file.
  const diff = dedentJs`
    diff --git a/file.txt b/file.txt
    index 1111111..2222222 100644
    --- a/file.txt
    +++ b/file.txt
    @@ -1,3 +1,5 @@
    +new 1
    +new 2
     line 1
     line 2
     line 3
  `;

  it('shifts lines by the changes in a diff', () => {
    let translations = DEFAULT_TRANSLATION_FUNCTIONS.translateLinesGivenDiff(
      [1, 2, 3],
      diff
    );
    assert.deepEqual(
      [...translations.entries()].map(([line, { newPosition }]) => [line, newPosition]),
      [
        [1, 3],
        [2, 4],
        [3, 5]
      ]
    );
  });

  it('maps diff positions to lines in the new version of the file', () => {
    // Position 1 is the first line after the hunk header.
    let positions = DEFAULT_TRANSLATION_FUNCTIONS.diffPositionToFilePosition(
      [1, 3, 5],
      diff
    );
    assert.deepEqual(
      [...positions.entries()],
      [
        [1, 1],
        [3, 3],
        [5, 5]
      ]
    );
  });
});
