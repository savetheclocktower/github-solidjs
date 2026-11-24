import fs from 'fs-extra';

import Repository from '../repository';

import State from './state';

/**
 * Git is asynchronously cloning a repository into this working directory.
 */
export default class Cloning extends State {
  remoteUrl: string;
  sourceRemoteName: string;
  signal?: AbortSignal;

  constructor(
    repository: Repository,
    remoteUrl: string,
    sourceRemoteName: string,
    signal?: AbortSignal
  ) {
    super(repository);
    this.remoteUrl = remoteUrl;
    this.sourceRemoteName = sourceRemoteName;
    this.signal = signal;
  }

  async start() {
    await fs.mkdirs(this.workdir());
    try {
      await this.doClone(this.remoteUrl, {
        recursive: true,
        sourceRemoteName: this.sourceRemoteName,
        signal: this.signal
      });
    } catch (error) {
      // When killed, `git clone` removes what it wrote, leaving the directory
      // as it was. Go back to `Empty` so the repository isn't stuck here.
      if (this.signal?.aborted) await this.transitionTo('Empty');
      throw error;
    }

    await this.transitionTo('Loading');
  }

  showGitTabLoading() {
    return true;
  }

  directClone(
    remoteUrl: string,
    options: {
      noLocal?: boolean;
      bare?: boolean;
      recursive?: boolean;
      sourceRemoteName?: string;
    } = {}
  ) {
    return this.git().clone(remoteUrl, options);
  }
}

State.register(Cloning);
