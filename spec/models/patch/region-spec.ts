import { Marker, Range, TextBuffer } from 'atom';

import {
  Addition,
  Deletion,
  NoNewline,
  Region,
  Unchanged
} from '../../../lib/models/patch/region';
import { assert } from '../../helpers';

describe('Region', () => {
  let buffer: TextBuffer, marker: Marker;

  beforeEach(() => {
    buffer = new TextBuffer({
      text: '0000\n1111\n2222\n3333\n4444\n5555\n6666\n7777\n8888\n9999\n'
    });
    marker = buffer.markRange([
      [1, 0],
      [3, 4]
    ]);
  });

  describe('Addition', () => {
    let addition: Addition;

    beforeEach(() => {
      addition = new Addition(marker);
    });

    it('has marker and range accessors', () => {
      assert.strictEqual(addition.getMarker(), marker);
      assert.deepEqual(addition.getRange().serialize(), [
        [1, 0],
        [3, 4]
      ]);
      assert.strictEqual(addition.getStartBufferRow(), 1);
      assert.strictEqual(addition.getEndBufferRow(), 3);
    });

    it('delegates some methods to its row range', () => {
      assert.sameMembers(Array.from(addition.getBufferRows()), [1, 2, 3]);
      assert.strictEqual(addition.bufferRowCount(), 3);
      assert.isTrue(addition.includesBufferRow(2));
    });

    it('can be recognized by the isAddition predicate', () => {
      assert.isTrue(addition.isAddition());
      assert.isFalse(addition.isDeletion());
      assert.isFalse(addition.isUnchanged());
      assert.isFalse(addition.isNoNewline());

      assert.isTrue(addition.isChange());
    });

    it('executes the "addition" branch of a when() call', () => {
      let result = addition.when({
        addition: () => 'correct',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline',
        default: () => 'wrong: default'
      });
      assert.strictEqual(result, 'correct');
    });

    it('executes the "default" branch of a when() call when no "addition" is provided', () => {
      let result = addition.when({
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline',
        default: () => 'correct'
      });
      assert.strictEqual(result, 'correct');
    });

    // The port throws here; the original returned `undefined`. Every caller
    // in lib/ either handles all region kinds or passes `default`.
    it('throws from when() if neither "addition" nor "default" are provided', () => {
      assert.throws(
        () =>
          // @ts-expect-error -- deliberately incomplete, to test the throw
          addition.when({
            deletion: () => 'wrong: deletion',
            unchanged: () => 'wrong: unchanged',
            nonewline: () => 'wrong: nonewline'
          }),
        /Incomplete implementation of Region#when/
      );
    });

    it('uses "+" as a prefix for toStringIn()', () => {
      assert.strictEqual(addition.toStringIn(buffer), '+1111\n+2222\n+3333\n');
    });

    it('inverts to a deletion', () => {
      let inverted = addition.invertIn(buffer);
      assert.isTrue(inverted.isDeletion());
      assert.deepEqual(
        inverted.getRange().serialize(),
        addition.getRange().serialize()
      );
    });
  });

  describe('Deletion', () => {
    let deletion: Deletion;

    beforeEach(() => {
      deletion = new Deletion(marker);
    });

    it('can be recognized by the isDeletion predicate', () => {
      assert.isFalse(deletion.isAddition());
      assert.isTrue(deletion.isDeletion());
      assert.isFalse(deletion.isUnchanged());
      assert.isFalse(deletion.isNoNewline());

      assert.isTrue(deletion.isChange());
    });

    it('executes the "deletion" branch of a when() call', () => {
      let result = deletion.when({
        addition: () => 'wrong: addition',
        deletion: () => 'correct',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline',
        default: () => 'wrong: default'
      });
      assert.strictEqual(result, 'correct');
    });

    it('executes the "default" branch of a when() call when no "deletion" is provided', () => {
      let result = deletion.when({
        addition: () => 'wrong: addition',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline',
        default: () => 'correct'
      });
      assert.strictEqual(result, 'correct');
    });

    // The port throws here; the original returned `undefined`. Every caller
    // in lib/ either handles all region kinds or passes `default`.
    it('throws from when() if neither "deletion" nor "default" are provided', () => {
      assert.throws(
        () =>
          // @ts-expect-error -- deliberately incomplete, to test the throw
          deletion.when({
            addition: () => 'wrong: addition',
            unchanged: () => 'wrong: unchanged',
            nonewline: () => 'wrong: nonewline'
          }),
        /Incomplete implementation of Region#when/
      );
    });

    it('uses "-" as a prefix for toStringIn()', () => {
      assert.strictEqual(deletion.toStringIn(buffer), '-1111\n-2222\n-3333\n');
    });

    it('inverts to an addition', () => {
      let inverted = deletion.invertIn(buffer);
      assert.isTrue(inverted.isAddition());
      assert.deepEqual(
        inverted.getRange().serialize(),
        deletion.getRange().serialize()
      );
    });
  });

  describe('Unchanged', () => {
    let unchanged: Unchanged;

    beforeEach(() => {
      unchanged = new Unchanged(marker);
    });

    it('can be recognized by the isUnchanged predicate', () => {
      assert.isFalse(unchanged.isAddition());
      assert.isFalse(unchanged.isDeletion());
      assert.isTrue(unchanged.isUnchanged());
      assert.isFalse(unchanged.isNoNewline());

      assert.isFalse(unchanged.isChange());
    });

    it('executes the "unchanged" branch of a when() call', () => {
      let result = unchanged.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'correct',
        nonewline: () => 'wrong: nonewline',
        default: () => 'wrong: default'
      });
      assert.strictEqual(result, 'correct');
    });

    it('executes the "default" branch of a when() call when no "unchanged" is provided', () => {
      let result = unchanged.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        nonewline: () => 'wrong: nonewline',
        default: () => 'correct'
      });
      assert.strictEqual(result, 'correct');
    });

    // The port throws here; the original returned `undefined`. Every caller
    // in lib/ either handles all region kinds or passes `default`.
    it('throws from when() if neither "unchanged" nor "default" are provided', () => {
      assert.throws(
        () =>
          // @ts-expect-error -- deliberately incomplete, to test the throw
          unchanged.when({
            addition: () => 'wrong: addition',
            deletion: () => 'wrong: deletion',
            nonewline: () => 'wrong: nonewline'
          }),
        /Incomplete implementation of Region#when/
      );
    });

    it('uses " " as a prefix for toStringIn()', () => {
      assert.strictEqual(unchanged.toStringIn(buffer), ' 1111\n 2222\n 3333\n');
    });

    it('inverts as itself', () => {
      let inverted = unchanged.invertIn(buffer);
      assert.isTrue(inverted.isUnchanged());
      assert.deepEqual(
        inverted.getRange().serialize(),
        unchanged.getRange().serialize()
      );
    });
  });

  describe('NoNewline', () => {
    let noNewline: NoNewline;

    beforeEach(() => {
      noNewline = new NoNewline(marker);
    });

    it('can be recognized by the isNoNewline predicate', () => {
      assert.isFalse(noNewline.isAddition());
      assert.isFalse(noNewline.isDeletion());
      assert.isFalse(noNewline.isUnchanged());
      assert.isTrue(noNewline.isNoNewline());

      assert.isFalse(noNewline.isChange());
    });

    it('executes the "nonewline" branch of a when() call', () => {
      let result = noNewline.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'correct',
        default: () => 'wrong: default'
      });
      assert.strictEqual(result, 'correct');
    });

    it('executes the "default" branch of a when() call when no "nonewline" is provided', () => {
      let result = noNewline.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        default: () => 'correct'
      });
      assert.strictEqual(result, 'correct');
    });

    // The port throws here; the original returned `undefined`. Every caller
    // in lib/ either handles all region kinds or passes `default`.
    it('throws from when() if neither "nonewline" nor "default" are provided', () => {
      assert.throws(
        () =>
          // @ts-expect-error -- deliberately incomplete, to test the throw
          noNewline.when({
            addition: () => 'wrong: addition',
            deletion: () => 'wrong: deletion',
            unchanged: () => 'wrong: unchanged'
          }),
        /Incomplete implementation of Region#when/
      );
    });

    it('uses "\\" as a prefix for toStringIn()', () => {
      assert.strictEqual(
        noNewline.toStringIn(buffer),
        '\\1111\n\\2222\n\\3333\n'
      );
    });

    it('inverts as another nonewline change', () => {
      let inverted = noNewline.invertIn(buffer);
      assert.isTrue(inverted.isNoNewline());
      assert.deepEqual(
        inverted.getRange().serialize(),
        noNewline.getRange().serialize()
      );
    });
  });

  describe('intersectRows()', () => {
    function assertIntersections(
      actual: ReturnType<Region['intersectRows']>,
      expected: Array<{
        intersection: ReturnType<Range['serialize']>;
        gap: boolean;
      }>
    ) {
      let serialized = actual.map(({ intersection, gap }) => ({
        intersection: intersection.serialize(),
        gap
      }));
      assert.deepEqual(serialized, expected);
    }

    it('returns an array containing all gaps with no intersection rows', () => {
      let region = new Addition(
        buffer.markRange([
          [1, 0],
          [3, Infinity]
        ])
      );

      assertIntersections(region.intersectRows(new Set([0, 5, 6]), false), []);
      assertIntersections(region.intersectRows(new Set([0, 5, 6]), true), [
        {
          intersection: [
            [1, 0],
            [3, Infinity]
          ],
          gap: true
        }
      ]);
    });

    it('detects an intersection at the beginning of the range', () => {
      let region = new Deletion(
        buffer.markRange([
          [2, 0],
          [6, Infinity]
        ])
      );
      let rowSet = new Set([0, 1, 2, 3]);

      assertIntersections(region.intersectRows(rowSet, false), [
        {
          intersection: [
            [2, 0],
            [3, Infinity]
          ],
          gap: false
        }
      ]);
      assertIntersections(region.intersectRows(rowSet, true), [
        {
          intersection: [
            [2, 0],
            [3, Infinity]
          ],
          gap: false
        },
        {
          intersection: [
            [4, 0],
            [6, Infinity]
          ],
          gap: true
        }
      ]);
    });

    it('detects an intersection in the middle of the range', () => {
      let region = new Unchanged(
        buffer.markRange([
          [2, 0],
          [6, Infinity]
        ])
      );
      let rowSet = new Set([0, 3, 4, 8, 9]);

      assertIntersections(region.intersectRows(rowSet, false), [
        {
          intersection: [
            [3, 0],
            [4, Infinity]
          ],
          gap: false
        }
      ]);
      assertIntersections(region.intersectRows(rowSet, true), [
        {
          intersection: [
            [2, 0],
            [2, Infinity]
          ],
          gap: true
        },
        {
          intersection: [
            [3, 0],
            [4, Infinity]
          ],
          gap: false
        },
        {
          intersection: [
            [5, 0],
            [6, Infinity]
          ],
          gap: true
        }
      ]);
    });

    it('detects an intersection at the end of the range', () => {
      let region = new Addition(
        buffer.markRange([
          [2, 0],
          [6, Infinity]
        ])
      );
      let rowSet = new Set([4, 5, 6, 7, 10, 11]);

      assertIntersections(region.intersectRows(rowSet, false), [
        {
          intersection: [
            [4, 0],
            [6, Infinity]
          ],
          gap: false
        }
      ]);
      assertIntersections(region.intersectRows(rowSet, true), [
        {
          intersection: [
            [2, 0],
            [3, Infinity]
          ],
          gap: true
        },
        {
          intersection: [
            [4, 0],
            [6, Infinity]
          ],
          gap: false
        }
      ]);
    });

    it('detects multiple intersections', () => {
      let region = new Deletion(
        buffer.markRange([
          [2, 0],
          [8, Infinity]
        ])
      );
      let rowSet = new Set([0, 3, 4, 6, 7, 10]);

      assertIntersections(region.intersectRows(rowSet, false), [
        {
          intersection: [
            [3, 0],
            [4, Infinity]
          ],
          gap: false
        },
        {
          intersection: [
            [6, 0],
            [7, Infinity]
          ],
          gap: false
        }
      ]);
      assertIntersections(region.intersectRows(rowSet, true), [
        {
          intersection: [
            [2, 0],
            [2, Infinity]
          ],
          gap: true
        },
        {
          intersection: [
            [3, 0],
            [4, Infinity]
          ],
          gap: false
        },
        {
          intersection: [
            [5, 0],
            [5, Infinity]
          ],
          gap: true
        },
        {
          intersection: [
            [6, 0],
            [7, Infinity]
          ],
          gap: false
        },
        {
          intersection: [
            [8, 0],
            [8, Infinity]
          ],
          gap: true
        }
      ]);
    });
  });

  it('correctly prefixes empty lines in its range', () => {
    //                               0      1 2     3 4 5     6 7      8
    let b = new TextBuffer({ text: 'before\n\n0001\n\n\n0002\n\nafter\n' });
    let region = new Addition(
      b.markRange([
        [1, 0],
        [6, 0]
      ])
    );

    assert.strictEqual(region.toStringIn(b), '+\n+0001\n+\n+\n+0002\n+\n');
  });
});
