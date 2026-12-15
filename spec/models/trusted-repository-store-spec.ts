import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';

import TrustedRepositoryStore from '../../lib/models/trusted-repository-store';
import { assert, assertIsRejected } from '../helpers';

describe('TrustedRepositoryStore', function () {
  let configDirPath: string;
  let gitDir: string;
  let store: TrustedRepositoryStore;

  beforeEach(async function () {
    configDirPath = temp.mkdirSync('github-config-');
    // Real paths: on macOS the temp dir is under a symlink (`/var` →
    // `/private/var`), and the store canonicalizes.
    gitDir = await fs.realpath(temp.mkdirSync('github-repo-'));
    store = new TrustedRepositoryStore(configDirPath);
  });

  function readFile() {
    return fs.readJson(store.filePath);
  }

  it('keeps its file under the config directory', function () {
    assert.strictEqual(
      store.filePath,
      path.join(configDirPath, 'github', 'trusted-repositories.json')
    );
  });

  describe('when there is no file yet', function () {
    it('trusts nothing', async function () {
      assert.isFalse(await store.isTrusted(gitDir, 'abc'));
      assert.deepEqual(await store.list(), []);
    });

    it('creates the file (and its directory) on the first write', async function () {
      await store.trust(gitDir, 'abc');
      const data = await readFile();
      assert.strictEqual(data.version, 1);
      assert.lengthOf(data.repositories, 1);
    });
  });

  it('trusts a repository with the fingerprint it was trusted with', async function () {
    await store.trust(gitDir, 'abc');
    assert.isTrue(await store.isTrusted(gitDir, 'abc'));
  });

  it('does not trust a repository whose fingerprint has changed', async function () {
    await store.trust(gitDir, 'abc');
    assert.isFalse(await store.isTrusted(gitDir, 'def'));
  });

  it('does not trust other repositories', async function () {
    const otherGitDir = await fs.realpath(temp.mkdirSync('github-repo-'));
    await store.trust(gitDir, 'abc');
    assert.isFalse(await store.isTrusted(otherGitDir, 'abc'));
  });

  it('replaces an earlier entry for the same repository', async function () {
    await store.trust(gitDir, 'abc');
    await store.trust(gitDir, 'def');

    const repositories = await store.list();
    assert.lengthOf(repositories, 1);
    assert.strictEqual(repositories[0].fingerprint, 'def');
    assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    assert.isTrue(await store.isTrusted(gitDir, 'def'));
  });

  it('records when trust was granted', async function () {
    // `new Date()`, not `Date.now()`: the spec runner mocks the latter.
    const before = new Date().getTime();
    await store.trust(gitDir, 'abc');
    const [entry] = await store.list();
    const trustedAt = Date.parse(entry.trustedAt);
    const after = new Date().getTime();
    assert.isTrue(trustedAt >= before, `${entry.trustedAt} is too early`);
    assert.isTrue(trustedAt <= after, `${entry.trustedAt} is too late`);
  });

  it('revokes trust', async function () {
    await store.trust(gitDir, 'abc');
    await store.revoke(gitDir);
    assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    assert.deepEqual(await store.list(), []);
  });

  it('treats revoking an untrusted repository as a no-op', async function () {
    await store.revoke(gitDir);
    assert.deepEqual(await store.list(), []);
  });

  it('revokes trust for a repository that no longer exists', async function () {
    await store.trust(gitDir, 'abc');
    await fs.remove(gitDir);
    await store.revoke(gitDir);
    assert.deepEqual(await store.list(), []);
  });

  it('refuses to trust a path that does not exist', async function () {
    const missing = path.join(gitDir, 'nope');
    await assertIsRejected(store.trust(missing, 'abc'), /does not exist/);
    assert.isFalse(await store.isTrusted(missing, 'abc'));
  });

  describe('paths', function () {
    it('stores the real path', async function () {
      const link = path.join(temp.mkdirSync('github-link-'), 'link');
      await fs.symlink(gitDir, link);

      await store.trust(link, 'abc');
      const [entry] = await store.list();
      assert.strictEqual(entry.gitDir, gitDir);
    });

    it('matches a repository reached through a symlink', async function () {
      const link = path.join(temp.mkdirSync('github-link-'), 'link');
      await fs.symlink(gitDir, link);

      await store.trust(gitDir, 'abc');
      assert.isTrue(await store.isTrusted(link, 'abc'));
    });

    it('matches a relative path', async function () {
      await store.trust(gitDir, 'abc');
      const relative = path.relative(process.cwd(), gitDir);
      assert.isTrue(await store.isTrusted(relative, 'abc'));
    });
  });

  describe('writing', function () {
    it('leaves no temporary files behind', async function () {
      await store.trust(gitDir, 'abc');
      await store.trust(gitDir, 'def');
      const files = await fs.readdir(path.dirname(store.filePath));
      assert.deepEqual(files, ['trusted-repositories.json']);
    });

    if (process.platform !== 'win32') {
      it('makes the file readable and writable only by its owner', async function () {
        await store.trust(gitDir, 'abc');
        const { mode } = await fs.stat(store.filePath);
        assert.strictEqual(mode & 0o777, 0o600);
      });
    }

    it('keeps every change when one store writes several times at once', async function () {
      const otherGitDirs = await Promise.all(
        [1, 2, 3].map(() => fs.realpath(temp.mkdirSync('github-repo-')))
      );
      await Promise.all([
        store.trust(gitDir, 'a'),
        ...otherGitDirs.map((dir, i) => store.trust(dir, `b${i}`))
      ]);
      assert.lengthOf(await store.list(), 4);
    });

    it('keeps going after a failed write', async function () {
      await assertIsRejected(store.trust(path.join(gitDir, 'nope'), 'abc'));
      await store.trust(gitDir, 'abc');
      assert.isTrue(await store.isTrusted(gitDir, 'abc'));
    });
  });

  describe('across windows', function () {
    it('sees trust granted by another store at its next check', async function () {
      const otherStore = new TrustedRepositoryStore(configDirPath);
      assert.isFalse(await store.isTrusted(gitDir, 'abc'));
      await otherStore.trust(gitDir, 'abc');
      assert.isTrue(await store.isTrusted(gitDir, 'abc'));
    });

    it('sees trust revoked by another store at its next check', async function () {
      const otherStore = new TrustedRepositoryStore(configDirPath);
      await store.trust(gitDir, 'abc');
      await otherStore.revoke(gitDir);
      assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    });

    it("keeps another store's earlier changes when writing", async function () {
      const otherGitDir = await fs.realpath(temp.mkdirSync('github-repo-'));
      const otherStore = new TrustedRepositoryStore(configDirPath);
      await otherStore.trust(otherGitDir, 'abc');
      await store.trust(gitDir, 'def');
      assert.lengthOf(await store.list(), 2);
    });
  });

  describe('when the file is corrupt', function () {
    async function writeRaw(contents: string) {
      await fs.mkdirp(path.dirname(store.filePath));
      await fs.writeFile(store.filePath, contents, 'utf8');
    }

    const validEntry = () => ({
      gitDir,
      fingerprint: 'abc',
      trustedAt: new Date().toISOString()
    });

    it('trusts nothing when the file is not JSON', async function () {
      await writeRaw('{"version": 1, "repositories": [');
      assert.isFalse(await store.isTrusted(gitDir, 'abc'));
      assert.deepEqual(await store.list(), []);
    });

    it('trusts nothing when the file has the wrong shape', async function () {
      await writeRaw(JSON.stringify({ version: 1, repositories: 'nope' }));
      assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    });

    it('trusts nothing when any entry has the wrong shape', async function () {
      await writeRaw(
        JSON.stringify({
          version: 1,
          repositories: [validEntry(), { gitDir, fingerprint: 123 }]
        })
      );
      assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    });

    it('trusts nothing when the file has no version', async function () {
      await writeRaw(JSON.stringify({ repositories: [validEntry()] }));
      assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    });

    it('moves the corrupt file aside and starts over on the next write', async function () {
      const garbage = 'not json at all';
      await writeRaw(garbage);

      await store.trust(gitDir, 'abc');

      assert.strictEqual(
        await fs.readFile(`${store.filePath}.corrupt`, 'utf8'),
        garbage
      );
      assert.isTrue(await store.isTrusted(gitDir, 'abc'));
      assert.lengthOf(await store.list(), 1);
    });
  });

  describe('when the file was written by a newer version', function () {
    let contents: string;

    beforeEach(async function () {
      contents = JSON.stringify({
        version: 2,
        repositories: [
          { gitDir, fingerprint: 'abc', trustedAt: new Date().toISOString() }
        ]
      });
      await fs.mkdirp(path.dirname(store.filePath));
      await fs.writeFile(store.filePath, contents, 'utf8');
    });

    it('trusts nothing, even entries that look valid', async function () {
      assert.isFalse(await store.isTrusted(gitDir, 'abc'));
      assert.deepEqual(await store.list(), []);
    });

    it('refuses to write, and leaves the file alone', async function () {
      await assertIsRejected(store.trust(gitDir, 'abc'), /newer version/);
      await assertIsRejected(store.revoke(gitDir), /newer version/);
      assert.strictEqual(await fs.readFile(store.filePath, 'utf8'), contents);
    });
  });

  if (process.platform !== 'win32' && process.getuid?.() !== 0) {
    describe('when the file cannot be read', function () {
      beforeEach(async function () {
        await store.trust(gitDir, 'abc');
        await fs.chmod(store.filePath, 0o000);
        spyOn(console, 'warn');
      });

      afterEach(async function () {
        await fs.chmod(store.filePath, 0o600);
      });

      it('trusts nothing, and says why', async function () {
        assert.isFalse(await store.isTrusted(gitDir, 'abc'));
        expect(console.warn).toHaveBeenCalled();
      });

      it('refuses to write', async function () {
        await assertIsRejected(store.trust(gitDir, 'def'));
      });
    });
  }
});
