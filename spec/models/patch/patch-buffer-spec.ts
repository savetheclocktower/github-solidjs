// @ts-nocheck -- Ported mechanically from the original package's JS spec;
// not yet typed. See the spec-porting notes (TODO: type this file).
import { Marker } from 'atom';

import PatchBuffer from '../../../lib/models/patch/patch-buffer';
import {
  assert,
  assertMarkerRanges,
  calledWith,
  dedentJs as dedent
} from '../../helpers';

describe('PatchBuffer', () => {
  let patchBuffer: PatchBuffer;

  beforeEach(() => {
    patchBuffer = new PatchBuffer();
    patchBuffer.getBuffer().setText(TEXT);
  });

  it('has simple accessors', () => {
    assert.strictEqual(patchBuffer.getBuffer().getText(), TEXT);
    assert.deepEqual(patchBuffer.getInsertionPoint().serialize(), [10, 0]);
    assert.isDefined(patchBuffer.getLayer('patch'));
  });

  it('creates and finds markers on specified layers', () => {
    let patchMarker = patchBuffer.markRange('patch', [
      [1, 0],
      [2, 4]
    ]);
    let hunkMarker = patchBuffer.markRange('hunk', [
      [2, 0],
      [3, 4]
    ]);

    assert.sameDeepMembers(patchBuffer.findMarkers('patch', {}), [patchMarker]);
    assert.sameDeepMembers(patchBuffer.findMarkers('hunk', {}), [hunkMarker]);
    assert.sameDeepMembers(patchBuffer.findAllMarkers({}), [
      patchMarker,
      hunkMarker
    ]);
  });

  it('clears markers from all layers at once', () => {
    patchBuffer.markRange('patch', [
      [0, 0],
      [0, 4]
    ]);
    patchBuffer.markPosition('hunk', [0, 1]);

    patchBuffer.clearAllLayers();

    assert.lengthOf(patchBuffer.findMarkers('patch', {}), 0);
    assert.lengthOf(patchBuffer.findMarkers('hunk', {}), 0);
  });

  describe('createSubBuffer', () => {
    it('creates a new PatchBuffer containing a subset of the original', () => {
      let m0 = patchBuffer.markRange('patch', [
        [1, 0],
        [3, 0]
      ]); // before
      let m1 = patchBuffer.markRange('hunk', [
        [2, 0],
        [4, 2]
      ]); // before, ending at the extraction point
      let m2 = patchBuffer.markRange('hunk', [
        [4, 2],
        [5, 0]
      ]); // within
      let m3 = patchBuffer.markRange('patch', [
        [6, 0],
        [7, 1]
      ]); // within
      let m4 = patchBuffer.markRange('hunk', [
        [7, 1],
        [9, 0]
      ]); // after, starting at the extraction point
      let m5 = patchBuffer.markRange('patch', [
        [8, 0],
        [10, 0]
      ]); // after

      let { patchBuffer: subPatchBuffer, markerMap } =
        patchBuffer.createSubBuffer([
          [4, 2],
          [7, 1]
        ]);

      // Original PatchBuffer should not be modified
      assert.strictEqual(patchBuffer.getBuffer().getText(), TEXT);
      assert.deepEqual(
        patchBuffer
          .findMarkers('patch', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [1, 0],
            [3, 0]
          ],
          [
            [6, 0],
            [7, 1]
          ],
          [
            [8, 0],
            [10, 0]
          ]
        ]
      );
      assert.deepEqual(
        patchBuffer
          .findMarkers('hunk', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [2, 0],
            [4, 2]
          ],
          [
            [4, 2],
            [5, 0]
          ],
          [
            [7, 1],
            [9, 0]
          ]
        ]
      );
      assert.deepEqual(m0.getRange().serialize(), [
        [1, 0],
        [3, 0]
      ]);
      assert.deepEqual(m1.getRange().serialize(), [
        [2, 0],
        [4, 2]
      ]);
      assert.deepEqual(m2.getRange().serialize(), [
        [4, 2],
        [5, 0]
      ]);
      assert.deepEqual(m3.getRange().serialize(), [
        [6, 0],
        [7, 1]
      ]);
      assert.deepEqual(m4.getRange().serialize(), [
        [7, 1],
        [9, 0]
      ]);
      assert.deepEqual(m5.getRange().serialize(), [
        [8, 0],
        [10, 0]
      ]);

      assert.isFalse(markerMap.has(m0));
      assert.isFalse(markerMap.has(m1));
      assert.isFalse(markerMap.has(m4));
      assert.isFalse(markerMap.has(m5));

      assert.strictEqual(
        subPatchBuffer.getBuffer().getText(),
        dedent`
        04
        0005
        0006
        0
      `
      );
      assert.deepEqual(
        subPatchBuffer
          .findMarkers('hunk', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [0, 0],
            [1, 0]
          ]
        ]
      );
      assert.deepEqual(
        subPatchBuffer
          .findMarkers('patch', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [2, 0],
            [3, 1]
          ]
        ]
      );
      assert.deepEqual(markerMap.get(m2).getRange().serialize(), [
        [0, 0],
        [1, 0]
      ]);
      assert.deepEqual(markerMap.get(m3).getRange().serialize(), [
        [2, 0],
        [3, 1]
      ]);
    });

    it('includes markers that cross into or across the chosen range', () => {
      patchBuffer.markRange('patch', [
        [0, 0],
        [4, 2]
      ]); // before -> within
      patchBuffer.markRange('hunk', [
        [6, 1],
        [8, 0]
      ]); // within -> after
      patchBuffer.markRange('addition', [
        [1, 0],
        [9, 4]
      ]); // before -> after

      let { patchBuffer: subPatchBuffer } = patchBuffer.createSubBuffer([
        [3, 1],
        [7, 3]
      ]);
      assert.strictEqual(
        subPatchBuffer.getBuffer().getText(),
        dedent`
        003
        0004
        0005
        0006
        000
      `
      );
      assertMarkerRanges(subPatchBuffer.getLayer('patch'), [
        [0, 0],
        [1, 2]
      ]);
      assertMarkerRanges(subPatchBuffer.getLayer('hunk'), [
        [3, 1],
        [4, 3]
      ]);
      assertMarkerRanges(subPatchBuffer.getLayer('addition'), [
        [0, 0],
        [4, 3]
      ]);
    });
  });

  describe('extractPatchBuffer', () => {
    it('extracts a subset of the buffer and layers as a new PatchBuffer', () => {
      let m0 = patchBuffer.markRange('patch', [
        [1, 0],
        [3, 0]
      ]); // before
      let m1 = patchBuffer.markRange('hunk', [
        [2, 0],
        [4, 2]
      ]); // before, ending at the extraction point
      let m2 = patchBuffer.markRange('hunk', [
        [4, 2],
        [5, 0]
      ]); // within
      let m3 = patchBuffer.markRange('patch', [
        [6, 0],
        [7, 1]
      ]); // within
      let m4 = patchBuffer.markRange('hunk', [
        [7, 1],
        [9, 0]
      ]); // after, starting at the extraction point
      let m5 = patchBuffer.markRange('patch', [
        [8, 0],
        [10, 0]
      ]); // after

      let { patchBuffer: subPatchBuffer, markerMap } =
        patchBuffer.extractPatchBuffer([
          [4, 2],
          [7, 1]
        ]);

      assert.strictEqual(
        patchBuffer.getBuffer().getText(),
        dedent`
        0000
        0001
        0002
        0003
        00007
        0008
        0009

      `
      );
      assert.deepEqual(
        patchBuffer
          .findMarkers('patch', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [1, 0],
            [3, 0]
          ],
          [
            [5, 0],
            [7, 0]
          ]
        ]
      );
      assert.deepEqual(
        patchBuffer
          .findMarkers('hunk', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [2, 0],
            [4, 2]
          ],
          [
            [4, 2],
            [6, 0]
          ]
        ]
      );
      assert.deepEqual(m0.getRange().serialize(), [
        [1, 0],
        [3, 0]
      ]);
      assert.deepEqual(m1.getRange().serialize(), [
        [2, 0],
        [4, 2]
      ]);
      assert.isTrue(m2.isDestroyed());
      assert.isTrue(m3.isDestroyed());
      assert.deepEqual(m4.getRange().serialize(), [
        [4, 2],
        [6, 0]
      ]);
      assert.deepEqual(m5.getRange().serialize(), [
        [5, 0],
        [7, 0]
      ]);

      assert.isFalse(markerMap.has(m0));
      assert.isFalse(markerMap.has(m1));
      assert.isFalse(markerMap.has(m4));
      assert.isFalse(markerMap.has(m5));

      assert.strictEqual(
        subPatchBuffer.getBuffer().getText(),
        dedent`
        04
        0005
        0006
        0
      `
      );
      assert.deepEqual(
        subPatchBuffer
          .findMarkers('hunk', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [0, 0],
            [1, 0]
          ]
        ]
      );
      assert.deepEqual(
        subPatchBuffer
          .findMarkers('patch', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [2, 0],
            [3, 1]
          ]
        ]
      );
      assert.deepEqual(markerMap.get(m2).getRange().serialize(), [
        [0, 0],
        [1, 0]
      ]);
      assert.deepEqual(markerMap.get(m3).getRange().serialize(), [
        [2, 0],
        [3, 1]
      ]);
    });

    it("does not destroy excluded markers at the extraction range's boundaries", () => {
      let before0 = patchBuffer.markRange('patch', [
        [2, 0],
        [2, 0]
      ]);
      let before1 = patchBuffer.markRange('patch', [
        [2, 0],
        [2, 0]
      ]);
      let within0 = patchBuffer.markRange('patch', [
        [2, 0],
        [2, 1]
      ]);
      let within1 = patchBuffer.markRange('patch', [
        [3, 0],
        [3, 4]
      ]);
      let within2 = patchBuffer.markRange('patch', [
        [4, 0],
        [4, 0]
      ]);
      let after0 = patchBuffer.markRange('patch', [
        [4, 0],
        [4, 0]
      ]);
      let after1 = patchBuffer.markRange('patch', [
        [4, 0],
        [4, 0]
      ]);

      let { patchBuffer: subPatchBuffer, markerMap } =
        patchBuffer.extractPatchBuffer(
          [
            [2, 0],
            [4, 0]
          ],
          {
            exclude: new Set([before0, before1, after0, after1])
          }
        );

      assert.strictEqual(
        patchBuffer.getBuffer().getText(),
        dedent`
        0000
        0001
        0004
        0005
        0006
        0007
        0008
        0009

      `
      );
      assert.deepEqual(
        patchBuffer
          .findMarkers('patch', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [2, 0],
            [2, 0]
          ],
          [
            [2, 0],
            [2, 0]
          ],
          [
            [2, 0],
            [2, 0]
          ],
          [
            [2, 0],
            [2, 0]
          ]
        ]
      );

      assert.strictEqual(
        subPatchBuffer.getBuffer().getText(),
        dedent`
        0002
        0003

      `
      );
      assert.deepEqual(
        subPatchBuffer
          .findMarkers('patch', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [0, 0],
            [0, 1]
          ],
          [
            [1, 0],
            [1, 4]
          ],
          [
            [2, 0],
            [2, 0]
          ]
        ]
      );

      assert.isFalse(markerMap.has(before0));
      assert.isFalse(markerMap.has(before1));
      assert.isTrue(markerMap.has(within0));
      assert.isTrue(markerMap.has(within1));
      assert.isTrue(markerMap.has(within2));
      assert.isFalse(markerMap.has(after0));
      assert.isFalse(markerMap.has(after1));

      assert.isFalse(before0.isDestroyed());
      assert.isFalse(before1.isDestroyed());
      assert.isTrue(within0.isDestroyed());
      assert.isTrue(within1.isDestroyed());
      assert.isTrue(within2.isDestroyed());
      assert.isFalse(after0.isDestroyed());
      assert.isFalse(after1.isDestroyed());
    });
  });

  describe('deleteLastNewline', () => {
    it('is a no-op on an empty buffer', () => {
      let empty = new PatchBuffer();
      assert.strictEqual(empty.getBuffer().getText(), '');
      empty.deleteLastNewline();
      assert.strictEqual(empty.getBuffer().getText(), '');
    });

    it('is a no-op if the buffer does not end with a newline', () => {
      let endsWithoutNL = new PatchBuffer();
      endsWithoutNL.getBuffer().setText('0\n1\n2\n3');
      endsWithoutNL.deleteLastNewline();
      assert.strictEqual(endsWithoutNL.getBuffer().getText(), '0\n1\n2\n3');
    });

    it('deletes the final newline', () => {
      let endsWithNL = new PatchBuffer();
      endsWithNL.getBuffer().setText('0\n1\n2\n3\n');
      endsWithNL.deleteLastNewline();
      assert.strictEqual(endsWithNL.getBuffer().getText(), '0\n1\n2\n3');
    });

    it('deletes at most one trailing newline', () => {
      let endsWithMultiNL = new PatchBuffer();
      endsWithMultiNL.getBuffer().setText('0\n1\n2\n3\n\n\n');
      endsWithMultiNL.deleteLastNewline();
      assert.strictEqual(
        endsWithMultiNL.getBuffer().getText(),
        '0\n1\n2\n3\n\n'
      );
    });
  });

  describe('adopt', () => {
    it('destroys existing content and markers and replaces them with those from the argument', () => {
      let original = new PatchBuffer();
      original.getBuffer().setText(dedent`
        before 0
        before 1
        before 2
      `);

      let originalMarkers = [
        original.markRange('patch', [
          [0, 0],
          [2, 3]
        ]),
        original.markRange('patch', [
          [1, 3],
          [2, 0]
        ]),
        original.markRange('hunk', [
          [0, 0],
          [0, 7]
        ])
      ];

      let adoptee = new PatchBuffer();
      adoptee.getBuffer().setText(dedent`
        after 0
        after 1
        after 2
        after 3
      `);

      let adopteeMarkers = [
        adoptee.markRange('addition', [
          [2, 0],
          [3, 7]
        ]),
        adoptee.markRange('patch', [
          [1, 0],
          [2, 0]
        ])
      ];

      let map = original.adopt(adoptee);

      assert.strictEqual(
        original.getBuffer().getText(),
        dedent`
        after 0
        after 1
        after 2
        after 3
      `
      );

      assert.sameDeepMembers(
        original.findMarkers('patch', {}).map((m) => m.getRange().serialize()),
        [
          [
            [1, 0],
            [2, 0]
          ]
        ]
      );
      assert.sameDeepMembers(
        original
          .findMarkers('addition', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [2, 0],
            [3, 7]
          ]
        ]
      );
      assert.lengthOf(original.findMarkers('hunk', {}), 0);

      for (let originalMarker of originalMarkers) {
        assert.isFalse(map.has(originalMarker));
        assert.isTrue(originalMarker.isDestroyed());
      }

      for (let adopteeMarker of adopteeMarkers) {
        assert.isTrue(map.has(adopteeMarker));
        assert.isFalse(adopteeMarker.isDestroyed());
        assert.isFalse(map.get(adopteeMarker).isDestroyed());
        assert.deepEqual(
          adopteeMarker.getRange().serialize(),
          map.get(adopteeMarker).getRange().serialize()
        );
      }
    });
  });

  describe('deferred-marking modifications', () => {
    it('performs multiple modifications and only creates markers at the end', () => {
      let inserter = patchBuffer.createInserterAtEnd();
      let cb0 = jasmine.createSpy('spy');
      let cb1 = jasmine.createSpy('spy');
      let cb2 = jasmine.createSpy('spy');

      inserter.markWhile(
        'addition',
        () => {
          inserter.insert('0010\n');
          inserter.insertMarked('0011\n', 'patch', {
            invalidate: 'never',
            callback: cb0
          });
          inserter.insert('0012\n');
          inserter.insertMarked('0013\n0014\n', 'hunk', {
            invalidate: 'surround',
            callback: cb1
          });
        },
        { invalidate: 'never', callback: cb2 }
      );

      assert.strictEqual(
        patchBuffer.getBuffer().getText(),
        dedent`
        ${TEXT}0010
        0011
        0012
        0013
        0014

      `
      );

      assert.isFalse(cb0.wasCalled);
      assert.isFalse(cb1.wasCalled);
      assert.isFalse(cb2.wasCalled);
      assert.lengthOf(patchBuffer.findMarkers('addition', {}), 0);
      assert.lengthOf(patchBuffer.findMarkers('patch', {}), 0);
      assert.lengthOf(patchBuffer.findMarkers('hunk', {}), 0);

      inserter.apply();

      assert.lengthOf(patchBuffer.findMarkers('patch', {}), 1);
      let [marker0] = patchBuffer.findMarkers('patch', {});
      assert.isTrue(calledWith(cb0, marker0));

      assert.lengthOf(patchBuffer.findMarkers('hunk', {}), 1);
      let [marker1] = patchBuffer.findMarkers('hunk', {});
      assert.isTrue(calledWith(cb1, marker1));

      assert.lengthOf(patchBuffer.findMarkers('addition', {}), 1);
      let [marker2] = patchBuffer.findMarkers('addition', {});
      assert.isTrue(calledWith(cb2, marker2));
    });

    it('inserts into the middle of an existing buffer', () => {
      let inserter = patchBuffer.createInserterAt([4, 2]);
      let callback = jasmine.createSpy('spy');

      inserter.insert('aa\nbbbb\n');
      inserter.insertMarked('-patch-\n-patch-\n', 'patch', { callback });
      inserter.insertMarked('-hunk-\ndd', 'hunk', {});

      assert.strictEqual(
        patchBuffer.getBuffer().getText(),
        dedent`
        0000
        0001
        0002
        0003
        00aa
        bbbb
        -patch-
        -patch-
        -hunk-
        dd04
        0005
        0006
        0007
        0008
        0009

      `
      );

      assert.lengthOf(patchBuffer.findMarkers('patch', {}), 0);
      assert.lengthOf(patchBuffer.findMarkers('hunk', {}), 0);
      assert.isFalse(callback.wasCalled);

      inserter.apply();

      assert.lengthOf(patchBuffer.findMarkers('patch', {}), 1);
      let [marker] = patchBuffer.findMarkers('patch', {});
      assert.isTrue(calledWith(callback, marker));
    });

    it('preserves markers that should be before or after the modification region', () => {
      let invalidBefore = patchBuffer.markRange('patch', [
        [1, 0],
        [1, 0]
      ]);
      let before0 = patchBuffer.markRange(
        'patch',
        [
          [1, 0],
          [4, 0]
        ],
        { exclusive: true }
      );
      let before1 = patchBuffer.markRange(
        'hunk',
        [
          [4, 0],
          [4, 0]
        ],
        { exclusive: true }
      );
      let before2 = patchBuffer.markRange(
        'addition',
        [
          [3, 0],
          [4, 0]
        ],
        { exclusive: true, reversed: true }
      );
      let before3 = patchBuffer.markRange(
        'nonewline',
        [
          [4, 0],
          [4, 0]
        ],
        { exclusive: true, reversed: true }
      );
      let after0 = patchBuffer.markPosition('patch', [4, 0], {
        exclusive: true
      });
      let after1 = patchBuffer.markRange(
        'patch',
        [
          [4, 0],
          [4, 3]
        ],
        { exclusive: true }
      );
      let after2 = patchBuffer.markRange(
        'deletion',
        [
          [4, 0],
          [5, 0]
        ],
        { exclusive: true, reversed: true }
      );
      let after3 = patchBuffer.markRange(
        'nonewline',
        [
          [4, 0],
          [4, 0]
        ],
        { exclusive: true, reversed: true }
      );
      let invalidAfter = patchBuffer.markRange('hunk', [
        [5, 0],
        [6, 0]
      ]);

      let inserter = patchBuffer.createInserterAt([4, 0]);
      inserter.keepBefore([before0, before1, before2, before3, invalidBefore]);
      inserter.keepAfter([after0, after1, after2, after3, invalidAfter]);

      let marker = null;
      let callback = (m) => {
        marker = m;
      };
      inserter.insertMarked('A\nB\nC\nD\nE\n', 'addition', { callback });

      inserter.apply();

      assert.deepEqual(before0.getRange().serialize(), [
        [1, 0],
        [4, 0]
      ]);
      assert.deepEqual(before1.getRange().serialize(), [
        [4, 0],
        [4, 0]
      ]);
      assert.deepEqual(before2.getRange().serialize(), [
        [3, 0],
        [4, 0]
      ]);
      assert.deepEqual(before3.getRange().serialize(), [
        [4, 0],
        [4, 0]
      ]);
      assert.deepEqual(marker.getRange().serialize(), [
        [4, 0],
        [9, 0]
      ]);
      assert.deepEqual(after0.getRange().serialize(), [
        [9, 0],
        [9, 0]
      ]);
      assert.deepEqual(after1.getRange().serialize(), [
        [9, 0],
        [9, 3]
      ]);
      assert.deepEqual(after2.getRange().serialize(), [
        [9, 0],
        [10, 0]
      ]);
      assert.deepEqual(after3.getRange().serialize(), [
        [9, 0],
        [9, 0]
      ]);

      assert.deepEqual(invalidBefore.getRange().serialize(), [
        [1, 0],
        [1, 0]
      ]);
      assert.deepEqual(invalidAfter.getRange().serialize(), [
        [10, 0],
        [11, 0]
      ]);
    });

    it('appends another PatchBuffer at its insertion point', () => {
      let subPatchBuffer = new PatchBuffer();
      subPatchBuffer.getBuffer().setText(dedent`
        aaaa
        bbbb
        cc
      `);

      let m0 = subPatchBuffer.markPosition('patch', [0, 0]);
      let m1 = subPatchBuffer.markRange('hunk', [
        [0, 0],
        [1, 4]
      ]);
      let m2 = subPatchBuffer.markRange('addition', [
        [1, 2],
        [2, 2]
      ]);

      let mBefore = patchBuffer.markRange('deletion', [
        [0, 0],
        [2, 0]
      ]);
      let mAfter = patchBuffer.markRange('deletion', [
        [7, 0],
        [7, 4]
      ]);

      let markerMap: Map<Marker, Marker>;
      patchBuffer
        .createInserterAt([3, 2])
        .insertPatchBuffer(subPatchBuffer, {
          callback: (m) => {
            markerMap = m;
          }
        })
        .apply();

      assert.strictEqual(
        patchBuffer.getBuffer().getText(),
        dedent`
        0000
        0001
        0002
        00aaaa
        bbbb
        cc03
        0004
        0005
        0006
        0007
        0008
        0009

      `
      );

      assert.deepEqual(mBefore.getRange().serialize(), [
        [0, 0],
        [2, 0]
      ]);
      assert.deepEqual(mAfter.getRange().serialize(), [
        [9, 0],
        [9, 4]
      ]);
      assert.isFalse(markerMap.has(mBefore));
      assert.isFalse(markerMap.has(mAfter));

      assert.deepEqual(
        patchBuffer
          .findMarkers('patch', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [3, 2],
            [3, 2]
          ]
        ]
      );
      assert.deepEqual(
        patchBuffer
          .findMarkers('hunk', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [3, 2],
            [4, 4]
          ]
        ]
      );
      assert.deepEqual(
        patchBuffer
          .findMarkers('addition', {})
          .map((m) => m.getRange().serialize()),
        [
          [
            [4, 2],
            [5, 2]
          ]
        ]
      );

      assert.deepEqual(markerMap.get(m0).getRange().serialize(), [
        [3, 2],
        [3, 2]
      ]);
      assert.deepEqual(markerMap.get(m1).getRange().serialize(), [
        [3, 2],
        [4, 4]
      ]);
      assert.deepEqual(markerMap.get(m2).getRange().serialize(), [
        [4, 2],
        [5, 2]
      ]);
    });
  });
});

let TEXT = dedent`
  0000
  0001
  0002
  0003
  0004
  0005
  0006
  0007
  0008
  0009

`;
