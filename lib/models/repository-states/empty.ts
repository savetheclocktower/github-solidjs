import State, { GitMethodOptions } from './state';

/**
 * The working directory exists, but contains no git repository yet.
 */
export default class Empty extends State {
  isEmpty() {
    return true;
  }

  init(options: GitMethodOptions['init'] = {}) {
    return this.transitionTo('Initializing', options);
  }

  clone(remoteUrl: string, sourceRemoteName: string, signal?: AbortSignal) {
    return this.transitionTo('Cloning', remoteUrl, sourceRemoteName, signal);
  }

  showGitTabInit() {
    return true;
  }
}

State.register(Empty);
