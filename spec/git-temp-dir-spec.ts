import * as fs from 'fs-extra';
import * as path from 'path';

import GitTempDir, { BIN_SCRIPTS } from '../lib/git-temp-dir';

import { assert } from './helpers';

describe('GitTempDir', () => {
  let tempDir: GitTempDir;

  beforeEach(() => {
    tempDir = new GitTempDir();
  });

  afterEach(async () => {
    await tempDir.dispose();
  });

  it('ensures that a temporary directory is populated', async () => {
    await tempDir.ensure();

    let root = tempDir.getRootPath()!;
    for (let script of Object.values(BIN_SCRIPTS)) {
      let stat = await fs.stat(path.join(root, script));
      assert.isTrue(stat.isFile());
      if (script.endsWith('.sh') && process.platform !== 'win32') {
        assert.isTrue(
          (stat.mode & fs.constants.S_IXUSR) === fs.constants.S_IXUSR
        );
      }
    }

    await tempDir.ensure();
    assert.strictEqual(root, tempDir.getRootPath());
  });

  it('generates getters for script paths', async () => {
    await tempDir.ensure();

    let scriptPath = tempDir.getScriptPath('git-credential-atom.js');
    assert.isTrue(scriptPath.startsWith(tempDir.getRootPath()!));
    assert.isTrue(scriptPath.endsWith('git-credential-atom.js'));

    assert.strictEqual(
      tempDir.getCredentialHelperJs(),
      tempDir.getScriptPath('git-credential-atom.js')
    );
    assert.strictEqual(
      tempDir.getCredentialHelperSh(),
      tempDir.getScriptPath('git-credential-atom.sh')
    );
    assert.strictEqual(
      tempDir.getAskPassJs(),
      tempDir.getScriptPath('git-askpass-atom.js')
    );
  });

  it('fails when the temp dir is not yet created', () => {
    assert.throws(() => tempDir.getAskPassJs(), /uninitialized GitTempDir/);
  });

  if (process.platform === 'win32') {
    it('generates options to create a TCP socket on an unbound port', async () => {
      await tempDir.ensure();

      assert.deepEqual(tempDir.getSocketOptions(), {
        port: 0,
        host: 'localhost'
      });
    });
  } else {
    it('generates a socket path within the directory', async () => {
      await tempDir.ensure();

      let opts = tempDir.getSocketOptions() as { path: string };
      assert.isTrue(opts.path.startsWith(tempDir.getRootPath()!));
    });
  }

  it('deletes the directory on dispose', async () => {
    await tempDir.ensure();

    let beforeStat = await fs.stat(tempDir.getRootPath()!);
    assert.isTrue(beforeStat.isDirectory());

    await tempDir.dispose();

    await assert.isRejected(fs.stat(tempDir.getRootPath()!), /ENOENT/);
  });
});
