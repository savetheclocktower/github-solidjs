import { pushAtKey } from '../helpers';

import { AbstractRemote, NULL_REMOTE } from './remote';

export default class RemoteSet {
  byName = new Map<string, AbstractRemote>();
  byDotcomRepo = new Map<string, AbstractRemote[]>();
  protocolCount = new Map<string, number>(); // ??

  constructor(iterable: AbstractRemote[] = []) {
    for (const remote of iterable) {
      this.add(remote);
    }
  }

  add(remote: AbstractRemote) {
    this.byName.set(remote.getName(), remote);
    if (remote.isGithubRepo()) {
      pushAtKey(this.byDotcomRepo, remote.getSlug(), remote);
    }
    if (remote.getProtocol()) {
      const count = this.protocolCount.get(remote.getProtocol() ?? '') || 0;
      this.protocolCount.set(remote.getProtocol() ?? '', count + 1);
    }
  }

  isEmpty() {
    return this.byName.size === 0;
  }

  size() {
    return this.byName.size;
  }

  withName(name: string | null): AbstractRemote {
    if (!name) return NULL_REMOTE;
    return this.byName.get(name) || NULL_REMOTE;
  }

  [Symbol.iterator]() {
    return this.byName.values();
  }

  filter(
    predicate: (
      remote: AbstractRemote,
      index: number,
      array: AbstractRemote[]
    ) => boolean
  ) {
    return new RemoteSet(Array.from(this).filter(predicate));
  }

  matchingGitHubRepository(owner: string, name: string): AbstractRemote[] {
    return this.byDotcomRepo.get(`${owner}/${name}`) || [];
  }

  mostUsedProtocol(choices: Array<'https' | 'ssh'>) {
    let best = choices[0];
    let bestCount = 0;
    for (const protocol of choices) {
      const count = this.protocolCount.get(protocol) || 0;
      if (count > bestCount) {
        bestCount = count;
        best = protocol;
      }
    }
    return best;
  }
}
