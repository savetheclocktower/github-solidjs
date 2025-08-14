import * as os from 'os';
import * as path from 'path';
import * as fs from 'fs-extra';

import { getPackageRoot, getTempDir } from './helpers';

export const BIN_SCRIPTS = {
  getCredentialHelperJs: 'git-credential-atom.js',
  getCredentialHelperSh: 'git-credential-atom.sh',
  getAskPassJs: 'git-askpass-atom.js',
  getAskPassSh: 'git-askpass-atom.sh',
  getSshWrapperSh: 'linux-ssh-wrapper.sh',
  getGpgWrapperSh: 'gpg-wrapper.sh'
};

export default class GitTempDir {
  constructor() {
    this.created = false;
  }

  async ensure() {
    if (this.created) {
      return;
    }

    this.root = await getTempDir({
      dir: process.platform === 'win32' ? os.tmpdir() : '/tmp',
      prefix: 'github-',
      symlinkOk: true,
    });

    await Promise.all(
      Object.values(BIN_SCRIPTS).map(async filename => {
        await fs.copy(
          path.resolve(getPackageRoot(), 'bin', filename),
          path.join(this.root, filename),
        );

        if (path.extname(filename) === '.sh') {
          await fs.chmod(path.join(this.root, filename), 0o700);
        }
      }),
    );

    this.created = true;
  }

  getRootPath() {
    return this.root;
  }

  getScriptPath(filename) {
    if (!this.created) {
      throw new Error(
        `Attempt to access filename ${filename} in uninitialized GitTempDir`
      );
    }

    return path.join(this.root, filename);
  }

  getSocketOptions() {
    if (process.platform === 'win32') {
      return { port: 0, host: 'localhost' };
    } else {
      return { path: this.getScriptPath('helper.sock') };
    }
  }

  dispose() {
    return fs.remove(this.root);
  }

  getCredentialHelperJs () {
    return this.getScriptPath(BIN_SCRIPTS['getCredentialHelperJs']);
  }

  getCredentialHelperSh () {
    return this.getScriptPath(BIN_SCRIPTS['getCredentialHelperSh']);
  }

  getAskPassJs () {
    return this.getScriptPath(BIN_SCRIPTS['getAskPassJs']);
  }

  getAskPassSh () {
    return this.getScriptPath(BIN_SCRIPTS['getAskPassSh']);
  }

  getSshWrapperSh () {
    return this.getScriptPath(BIN_SCRIPTS['getSshWrapperSh']);
  }

  getGpgWrapperSh () {
    return this.getScriptPath(BIN_SCRIPTS['getGpgWrapperSh']);
  }
}

function createGetter(key) {
  const filename = BIN_SCRIPTS[key];
  return function() { return this.getScriptPath(filename); };
}

for (const key in BIN_SCRIPTS) {
  GitTempDir.prototype[key] = createGetter(key);
}
