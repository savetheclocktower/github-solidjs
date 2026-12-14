import State, { GitMethodOptions } from './state';

/**
 * Initial state to be used when it's uncertain whether or not a git repository
 * is present in a working directory.
 *
 * If it is a git repository, transition to `Present` (or `Unsafe`, if Git
 * won't work in it); otherwise transition to `Empty`.
 */
export default class Loading extends State {
  async start() {
    const dotGitDir = await this.resolveDotGitDir();
    if (dotGitDir) {
      // Finding `.git` doesn't mean Git will work here; it refuses
      // repositories owned by another user.
      const unsafePath = await this.git().getUnsafeRepositoryPath();
      if (unsafePath) return this.transitionTo('Unsafe', unsafePath);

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
