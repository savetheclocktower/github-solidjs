import { fingerprintCommandConfig } from '../command-config';

import State, { GitMethodOptions } from './state';
import type { UntrustedConfigPayload } from './untrusted-config';

/**
 * Initial state to be used when it's uncertain whether or not a git repository
 * is present in a working directory.
 *
 * If it is a git repository, transition to `Present` (or to `UntrustedOwner`
 * or `UntrustedConfig`, if Git won't work in it or we shouldn't run Git in it
 * yet); otherwise transition to `Empty`.
 */
export default class Loading extends State {
  async start() {
    const dotGitDir = await this.resolveDotGitDir();
    if (dotGitDir) {
      // Finding `.git` doesn't mean Git will work here; it refuses
      // repositories owned by another user.
      const unsafePath = await this.git().getUnsafeRepositoryPath();
      if (unsafePath) return this.transitionTo('UntrustedOwner', unsafePath);

      // Nothing before this point runs anything the repository's config
      // names; loading it (`git status`, for one) can.
      const untrusted = await this.findUntrustedConfig(dotGitDir);
      if (untrusted) return this.transitionTo('UntrustedConfig', untrusted);

      this.repository.setGitDirectoryPath(dotGitDir);
      const history = await this.loadHistoryPayload();
      return this.transitionTo('Present', history);
    } else {
      return this.transitionTo('Empty');
    }
  }

  isLoading() {
    return true;
  }

  /**
   * If the repository's own config can make Git run programs, and the user
   * hasn't trusted exactly these settings, what `UntrustedConfig` needs to
   * know; otherwise `null`.
   */
  private async findUntrustedConfig(
    gitDir: string
  ): Promise<UntrustedConfigPayload | null> {
    const entries = await this.git().getCommandConfig();
    if (entries.length === 0) return null;

    const fingerprint = fingerprintCommandConfig(entries);
    const store = this.repository.trustStore;
    if (store && (await store.isTrusted(gitDir, fingerprint))) return null;

    return { gitDir, fingerprint, entries };
  }

  async init(options: GitMethodOptions['init'] = {}) {
    await this.getLoadPromise();
    await this.repository.init(options);
  }

  async clone(
    remoteUrl: string,
    sourceRemoteName?: string,
    signal?: AbortSignal
  ) {
    await this.getLoadPromise();
    await this.repository.clone(remoteUrl, sourceRemoteName, signal);
  }

  showGitTabLoading() {
    return true;
  }

  directResolveDotGitDir() {
    return this.git().resolveDotGitDir();
  }

  directGetConfig(key: string, options: { local?: boolean } = {}) {
    return this.git().getConfig(key, options);
  }

  directGetBlobContents(sha: string) {
    return this.git().getBlobContents(sha);
  }
}

State.register(Loading);
