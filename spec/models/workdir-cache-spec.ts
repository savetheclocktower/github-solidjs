import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';

import WorkdirCache from '../../lib/models/workdir-cache';
import { asUnsafeRepository, cloneRepository } from '../helpers';
import { assert } from '../helpers';

describe('WorkdirCache', function () {
  let cache: WorkdirCache;

  beforeEach(function () {
    cache = new WorkdirCache(5);
  });

  it('defaults to 1000 entries', function () {
    assert.strictEqual(new WorkdirCache().maxSize, 1000);
  });

  it('finds a workdir that is the given path', async function () {
    const sameDir = await cloneRepository('three-files');
    const workDir = await cache.find(sameDir);
    assert.equal(sameDir, workDir);
  });

  it("finds a workdir that's a parent of the given path", async function () {
    const expectedDir = await cloneRepository('three-files');
    const givenDir = path.join(expectedDir, 'subdir-1');
    const actualDir = await cache.find(givenDir);

    assert.equal(actualDir, expectedDir);
  });

  it('finds a workdir from within the .git directory', async function () {
    const expectedDir = await cloneRepository('three-files');
    const givenDir = path.join(expectedDir, '.git/hooks');
    const actualDir = await cache.find(givenDir);

    assert.strictEqual(actualDir, expectedDir);
  });

  it('finds a workdir from a gitdir file', async function () {
    const repoDir = await cloneRepository('three-files');
    const expectedDir = await fs.realpath(temp.mkdirSync());
    fs.writeFileSync(
      path.join(expectedDir, '.git'),
      `gitdir: ${path.join(repoDir, '.git')}`,
      'utf8'
    );
    const actualDir = await cache.find(expectedDir);

    assert.equal(actualDir, expectedDir);
  });

  it('returns null when a path is not in a git repository', async function () {
    const nonWorkdirPath = temp.mkdirSync();
    assert.isNull(await cache.find(nonWorkdirPath));
  });

  // pulsar-edit/github#28. Git refuses to work in a repository owned by
  // another user unless it's listed in `safe.directory`. Such a repository
  // shouldn't look like a folder that has none (where the Git tab offers to
  // create one); `find()` names it, so its `Repository` can explain.
  describe('in a repository that Git considers unsafe', function () {
    it('finds the workdir from the workdir itself', async function () {
      const dir = await cloneRepository('three-files');
      const result = await asUnsafeRepository(() => cache.find(dir));
      assert.strictEqual(result, dir);
    });

    it('finds the workdir from a subdirectory', async function () {
      const dir = await cloneRepository('three-files');
      const result = await asUnsafeRepository(() =>
        cache.find(path.join(dir, 'subdir-1'))
      );
      assert.strictEqual(result, dir);
    });
  });

  it('returns null when a path does not exist', async function () {
    const nope = path.join(
      __dirname,
      'does',
      'not',
      'exist',
      'no',
      'seriously',
      'why',
      'did',
      'you',
      'name',
      'a',
      'directory',
      'this'
    );
    assert.isNull(await cache.find(nope));
  });

  it('understands a file path', async function () {
    const expectedDir = await cloneRepository('three-files');
    const givenFile = path.join(expectedDir, 'subdir-1', 'b.txt');
    const actualDir = await cache.find(givenFile);

    assert.equal(actualDir, expectedDir);
  });

  it('caches previously discovered results', async function () {
    const expectedDir = await cloneRepository('three-files');
    const givenDir = path.join(expectedDir, 'subdir-1');

    // Prime the cache
    await cache.find(givenDir);
    assert.isTrue(cache.known.has(givenDir));

    spyOn(cache, 'revParse');
    const actualDir = await cache.find(givenDir);
    assert.equal(actualDir, expectedDir);
    expect(cache.revParse).not.toHaveBeenCalled();
  });

  it('removes all cached entries', async function () {
    const [dir0, dir1] = await Promise.all([
      cloneRepository('three-files'),
      cloneRepository('three-files')
    ]);

    const pathsToCheck = [
      dir0,
      path.join(dir0, 'a.txt'),
      path.join(dir0, 'subdir-1'),
      path.join(dir0, 'subdir-1', 'b.txt'),
      dir1
    ];
    const expectedWorkdirs = [dir0, dir0, dir0, dir0, dir1];

    // Prime the cache
    const initial = await Promise.all(
      pathsToCheck.map((input) => cache.find(input))
    );
    assert.deepEqual(initial, expectedWorkdirs);

    // Re-lookup and hit the cache
    spyOn(cache, 'revParse').andCallThrough();

    const relookup = await Promise.all(
      pathsToCheck.map((input) => cache.find(input))
    );
    assert.deepEqual(relookup, expectedWorkdirs);
    assert.equal(cache.revParse.callCount, 0);

    // Clear the cache.
    await cache.invalidate();

    // Re-lookup and miss the cache.
    const after = await Promise.all(
      pathsToCheck.map((input) => cache.find(input))
    );
    assert.deepEqual(after, expectedWorkdirs);
    expect(cache.revParse).toHaveBeenCalledWith(dir0);
    expect(cache.revParse).toHaveBeenCalledWith(path.join(dir0, 'a.txt'));
    expect(cache.revParse).toHaveBeenCalledWith(path.join(dir0, 'subdir-1'));
    expect(cache.revParse).toHaveBeenCalledWith(
      path.join(dir0, 'subdir-1', 'b.txt')
    );
    expect(cache.revParse).toHaveBeenCalledWith(dir1);
  });

  it('clears the cache when the maximum size is exceeded', async function () {
    const dirs = await Promise.all(
      Array(6)
        .fill(null, 0, 6)
        .map(() => cloneRepository('three-files'))
    );

    await Promise.all(dirs.slice(0, 5).map((dir) => cache.find(dir)));
    await cache.find(dirs[5]);

    const expectedDir = dirs[2];
    spyOn(cache, 'revParse').andCallThrough();
    const actualDir = await cache.find(expectedDir);
    assert.strictEqual(actualDir, expectedDir);
    expect(cache.revParse).toHaveBeenCalled();
  });
});
