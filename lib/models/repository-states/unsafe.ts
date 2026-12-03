import Repository from '../repository';

import State from './state';

/**
 * The working directory holds a Git repository, but Git refuses to work in it
 * because another user owns it and it isn't listed in the `safe.directory`
 * setting. (See pulsar-edit/github#28.)
 *
 * `trustRepository` adds it to `safe.directory` in the user's global Git
 * config and loads the repository again.
 */
export default class Unsafe extends State {
  /** The repository's path as Git reported it. */
  unsafePath: string;

  constructor(repository: Repository, unsafePath: string) {
    super(repository);
    this.unsafePath = unsafePath;
  }

  isUnsafe() {
    return true;
  }

  getUnsafePath() {
    return this.unsafePath;
  }

  async trustRepository() {
    await this.setConfig('safe.directory', this.unsafePath, {
      global: true,
      add: true
    });
    await this.transitionTo('Loading');
  }
}

State.register(Unsafe);
