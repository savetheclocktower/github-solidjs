// @ts-nocheck -- Ported mechanically from the original package's JS spec;
// not yet typed. See the spec-porting notes (TODO: type this file).
import { filter, MAX_PATCH_CHARS } from '../../../lib/models/patch/filter';
import { assert } from '../../helpers';

describe('patch filter', () => {
  it('passes through small patches as-is', () => {
    let original = new PatchBuilder()
      .addSmallPatch('path-a.txt')
      .addSmallPatch('path-b.txt')
      .toString();

    let { filtered, removed } = filter(original);
    assert.strictEqual(filtered, original);
    assert.sameMembers(Array.from(removed), []);
  });

  it('removes files from the patch that exceed the size threshold', () => {
    let original = new PatchBuilder()
      .addLargePatch('path-a.txt')
      .addSmallPatch('path-b.txt')
      .toString();

    let expected = new PatchBuilder().addSmallPatch('path-b.txt').toString();

    let { filtered, removed } = filter(original);
    assert.strictEqual(filtered, expected);
    assert.sameMembers(Array.from(removed), ['path-a.txt']);
  });
});

class PatchBuilder {
  constructor() {
    this.text = '';
  }

  addSmallPatch(fileName) {
    this.text += `diff --git a/${fileName} b/${fileName}\n`;
    this.text += '+aaaa\n';
    this.text += '+bbbb\n';
    this.text += '+cccc\n';
    this.text += '+dddd\n';
    this.text += '+eeee\n';
    return this;
  }

  addLargePatch(fileName) {
    this.text += `diff --git a/${fileName} b/${fileName}\n`;
    let line = '+yyyy\n';
    let totalSize = 0;
    while (totalSize < MAX_PATCH_CHARS) {
      this.text += line;
      totalSize += line.length;
    }
    return this;
  }

  toString() {
    return this.text;
  }
}
