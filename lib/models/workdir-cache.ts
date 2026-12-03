import fs from 'fs-extra';
import path from 'path';

import CompositeGitStrategy from '../composite-git-strategy';
import { GitError, unsafeRepositoryPath } from '../git-shell-out-strategy';
import { toNativePathSep } from '../helpers';
import { configKey } from '../package-config';

/**
 * Locate the nearest git working directory above a given starting point,
 * caching results.
 */
export default class WorkdirCache {
  maxSize: number;
  known = new Map<string, string | null>();

  constructor(maxSize = 1000) {
    this.maxSize = maxSize;
  }

  async find(startPath: string): Promise<string | null> {
    const cached = this.known.get(startPath);
    if (cached !== undefined) {
      return cached;
    }

    const workDir = await this.revParse(startPath);

    if (this.known.size >= this.maxSize) {
      this.known.clear();
    }
    this.known.set(startPath, workDir);

    return workDir;
  }

  invalidate() {
    this.known.clear();
  }

  async revParse(startPath: string): Promise<string | null> {
    try {
      const startDir = (await fs.stat(startPath)).isDirectory()
        ? startPath
        : path.dirname(startPath);

      // Within a git worktree, return a non-empty string containing the path
      // to the worktree root. Throw if a gitdir, outside of a worktree, or
      // startDir does not exist.
      const topLevel = await CompositeGitStrategy.create(startDir)
        .exec(['rev-parse', '--show-toplevel'])
        .catch((e) => {
          if (!GitError.is(e)) throw e;
          if (/this operation must be run in a work tree/.test(e.stdErr)) {
            return null;
          }
          // Git won't work in a repository owned by another user, but names
          // it. Use it, so the repository's state can say what's wrong
          // instead of looking absent.
          const unsafePath = unsafeRepositoryPath(e.stdErr);
          if (unsafePath) return unsafePath;
          throw e;
        });
      if (topLevel !== null) {
        return toNativePathSep(topLevel.trim());
      }

      // Within a gitdir, return the absolute path to the gitdir.
      // Outside of a gitdir or worktree, throw.
      const gitDir = await CompositeGitStrategy.create(startDir).exec([
        'rev-parse',
        '--absolute-git-dir'
      ]);
      return this.revParse(path.resolve(gitDir, '..'));
    } catch (e) {
      if (atom.config.get(configKey('reportCannotLocateWorkspaceError'))) {
        console.error(
          `Unable to locate git workspace root for ${startPath}. Expected if ${startPath} is not in a git repository.`,
          e
        );
      }
      return null;
    }
  }
}
