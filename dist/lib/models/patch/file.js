'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

class File {
  constructor({
    path,
    mode,
    symlink
  }) {
    this.path = path ?? null;
    this.mode = mode ?? null;
    this.symlink = symlink ?? null;
  }
  getPath() {
    return this.path;
  }
  getMode() {
    return this.mode;
  }
  getSymlink() {
    return this.symlink;
  }
  isSymlink() {
    return this.getMode() === File.modes.SYMLINK;
  }
  isRegularFile() {
    let mode = this.getMode();
    let {
      NORMAL,
      EXECUTABLE
    } = File.modes;
    return mode === NORMAL || mode === EXECUTABLE;
  }
  isExecutable() {
    return this.getMode() === File.modes.EXECUTABLE;
  }
  isPresent() {
    return true;
  }
  clone(opts = {}) {
    return new File({
      path: opts?.path ?? this.path,
      mode: opts?.mode ?? this.mode,
      symlink: opts?.symlink ?? this.symlink
    });
  }
}
File.modes = {
  // Non-executable, non-symlink
  NORMAL: '100644',
  // +x bit set
  EXECUTABLE: '100755',
  // Soft link to another filesystem location
  SYMLINK: '120000',
  // Submodule mount point
  GITLINK: '160000'
};
const NULL_FILE = {
  getPath() {
    return null;
  },
  getMode() {
    return null;
  },
  getSymlink() {
    return null;
  },
  isSymlink() {
    return false;
  },
  isRegularFile() {
    return false;
  },
  isExecutable() {
    return false;
  },
  isPresent() {
    return false;
  },
  clone(opts = {}) {
    if (Object.keys(opts).length === 0) return this;
    return new File({
      path: opts?.path ?? this.getPath(),
      mode: opts?.mode ?? this.getMode(),
      symlink: opts?.symlink ?? this.getSymlink()
    });
  }
};

exports.NULL_FILE = NULL_FILE;
exports.default = File;
