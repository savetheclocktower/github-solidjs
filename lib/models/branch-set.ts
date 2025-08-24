import util from 'util';

import { pushAtKey } from '../helpers';

import Branch, { AbstractBranch, NULL_BRANCH } from './branch';

/**
 * Store and index a set of Branches in a repository.
 */
export default class BranchSet {
  all: AbstractBranch[] = [];
  head: AbstractBranch = NULL_BRANCH;

  byUpstreamRef = new Map<string, AbstractBranch[]>();
  byPushRef = new Map<string, AbstractBranch[]>();

  constructor(all = []) {
    this.all = [];
    this.head = NULL_BRANCH;
    this.byUpstreamRef = new Map();
    this.byPushRef = new Map();
    for (const branch of all) {
      this.add(branch);
    }
  }

  add(branch: AbstractBranch) {
    this.all.push(branch);

    if (branch.isHead()) {
      this.head = branch;
    }

    const u = branch.getUpstream();
    if (u.isPresent() && u.isRemoteTracking()) {
      const k = `${u.getRemoteName()}\0${u.getRemoteRef()}`;
      pushAtKey(this.byUpstreamRef, k, branch);
    }

    const p = branch.getPush();
    if (p.isPresent() && p.isRemoteTracking()) {
      const k = `${p.getRemoteName()}\0${p.getRemoteRef()}`;
      pushAtKey(this.byPushRef, k, branch);
    }
  }

  getNames() {
    return this.all.map((branch) => branch.getName());
  }

  /**
   * Return the HEAD branch, or `NULL_BRANCH` if HEAD is not a branch. This can
   * happen if HEAD is unborn (the repository was just initialized) or if HEAD
   * is detached.
   */
  getHeadBranch() {
    return this.head;
  }

  /**
   * Return an array of {@link Branch}es that would be updated from a given
   * remote ref with a `git pull`. This corresponds with git's notion of an
   * _upstream_ and takes into account the current `branch.remote` setting and
   * `remote.<name>.fetch` refspec.
   */
  getPullTargets(remoteName: string, remoteRefName: string): AbstractBranch[] {
    return this.byUpstreamRef.get(`${remoteName}\0${remoteRefName}`) ?? [];
  }

  /**
   * Return an array of {@link Branch}es that will update a given remote ref on
   * an unqualified `git push`. This accounts for the current
   * `branch.pushRemote` setting and `remote.<name>.push` refspec.
   */
  getPushSources(remoteName: string, remoteRefName: string): AbstractBranch[] {
    return this.byPushRef.get(`${remoteName}\0${remoteRefName}`) || [];
  }

  inspect(_depth: number, _options: unknown) {
    return `BranchSet {${util.inspect(this.all)}}`;
  }
}
