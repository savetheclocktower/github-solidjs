import { AbstractRemote, NULL_REMOTE } from './remote';
import { pushAtKey } from '../helpers';

export default class RemoteSet {
  byName = new Map<string, AbstractRemote>();
  byDotcomRepo = new Map<string, AbstractRemote[]>();
  protocolCount = new Map<string, number>(); // ??

  constructor(iterable: AbstractRemote[] = []) {
    for (const remote of iterable) {
      this.add(remote);
    }
  }

  add(remote) {
    this.byName.set(remote.getName(), remote);
    if (remote.isGithubRepo()) {
      pushAtKey(this.byDotcomRepo, remote.getSlug(), remote);
    }
    if (remote.getProtocol()) {
      const count = this.protocolCount.get(remote.getProtocol()) || 0;
      this.protocolCount.set(remote.getProtocol(), count + 1);
    }
  }

  isEmpty() {
    return this.byName.size === 0;
  }

  size() {
    return this.byName.size;
  }

  withName(name: string): AbstractRemote {
    return this.byName.get(name) || NULL_REMOTE;
  }

  [Symbol.iterator]() {
    return this.byName.values();
  }

  filter(predicate) {
    return new RemoteSet(
      Array.from(this).filter(predicate),
    );
  }

  matchingGitHubRepository(owner: string, name: string): AbstractRemote[] {
    return this.byDotcomRepo.get(`${owner}/${name}`) || [];
  }

  mostUsedProtocol(choices: string[]) {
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
