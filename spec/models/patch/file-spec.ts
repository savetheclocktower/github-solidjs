import File, { NULL_FILE as nullFile } from '../../../lib/models/patch/file';
import { assert } from '../../helpers';

describe('File', () => {
  it("detects when it's a symlink", () => {
    assert.isTrue(
      new File({ path: 'path', mode: '120000', symlink: null }).isSymlink()
    );
    assert.isFalse(
      new File({ path: 'path', mode: '100644', symlink: null }).isSymlink()
    );
    assert.isFalse(nullFile.isSymlink());
  });

  it("detects when it's a regular file", () => {
    assert.isTrue(
      new File({ path: 'path', mode: '100644', symlink: null }).isRegularFile()
    );
    assert.isTrue(
      new File({ path: 'path', mode: '100755', symlink: null }).isRegularFile()
    );
    assert.isFalse(
      new File({ path: 'path', mode: '120000', symlink: null }).isRegularFile()
    );
    assert.isFalse(nullFile.isRegularFile());
  });

  it("detects when it's executable", () => {
    assert.isTrue(
      new File({ path: 'path', mode: '100755', symlink: null }).isExecutable()
    );
    assert.isFalse(
      new File({ path: 'path', mode: '100644', symlink: null }).isExecutable()
    );
    assert.isFalse(
      new File({ path: 'path', mode: '120000', symlink: null }).isExecutable()
    );
    assert.isFalse(nullFile.isExecutable());
  });

  it('clones itself with possible overrides', () => {
    let original = new File({
      path: 'original',
      mode: '100644',
      symlink: null
    });

    let dup0 = original.clone();
    assert.notStrictEqual(original, dup0);
    assert.strictEqual(dup0.getPath(), 'original');
    assert.strictEqual(dup0.getMode(), '100644');
    assert.isNull(dup0.getSymlink());

    let dup1 = original.clone({ path: 'replaced' });
    assert.notStrictEqual(original, dup1);
    assert.strictEqual(dup1.getPath(), 'replaced');
    assert.strictEqual(dup1.getMode(), '100644');
    assert.isNull(dup1.getSymlink());

    let dup2 = original.clone({ mode: '100755' });
    assert.notStrictEqual(original, dup2);
    assert.strictEqual(dup2.getPath(), 'original');
    assert.strictEqual(dup2.getMode(), '100755');
    assert.isNull(dup2.getSymlink());

    let dup3 = original.clone({ mode: '120000', symlink: 'destination' });
    assert.notStrictEqual(original, dup3);
    assert.strictEqual(dup3.getPath(), 'original');
    assert.strictEqual(dup3.getMode(), '120000');
    assert.strictEqual(dup3.getSymlink(), 'destination');
  });

  it('clones the null file as itself', () => {
    let dup = nullFile.clone();
    assert.strictEqual(dup, nullFile);
    assert.isFalse(dup.isPresent());
  });

  it('clones the null file with new properties', () => {
    let dup0 = nullFile.clone({ path: 'replaced' });
    assert.notStrictEqual(nullFile, dup0);
    assert.strictEqual(dup0.getPath(), 'replaced');
    assert.isNull(dup0.getMode());
    assert.isNull(dup0.getSymlink());
    assert.isTrue(dup0.isPresent());

    let dup1 = nullFile.clone({ mode: '120000' });
    assert.notStrictEqual(nullFile, dup1);
    assert.isNull(dup1.getPath());
    assert.strictEqual(dup1.getMode(), '120000');
    assert.isNull(dup1.getSymlink());
    assert.isTrue(dup1.isPresent());

    let dup2 = nullFile.clone({ symlink: 'target' });
    assert.notStrictEqual(nullFile, dup2);
    assert.isNull(dup2.getPath());
    assert.isNull(dup2.getMode());
    assert.strictEqual(dup2.getSymlink(), 'target');
    assert.isTrue(dup2.isPresent());
  });
});
