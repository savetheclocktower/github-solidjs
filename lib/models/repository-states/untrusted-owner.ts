import Repository from '../repository';

import State from './state';
import Untrusted from './untrusted';

/**
 * The working directory holds a Git repository, but Git refuses to work in it
 * because another user owns it and it isn't listed in the `safe.directory`
 * setting. (See pulsar-edit/github#28.)
 *
 * Trusting it adds it to `safe.directory` in the user's global Git config.
 */
export default class UntrustedOwner extends Untrusted {
  /** The repository's path as Git reported it. */
  unsafePath: string;

  constructor(repository: Repository, unsafePath: string) {
    super(repository);
    this.unsafePath = unsafePath;
  }

  getUnsafePath() {
    return this.unsafePath;
  }

  getUnsafeRisk() {
    return {
      summary:
        'is owned by a different user account. Git won’t work in it until ' +
        'you mark it as safe.',
      detail:
        `${this.unsafePath} is owned by a different user account than ` +
        'yours, so Git won’t work in it until you mark it as safe.\n\n' +
        'A repository’s configuration can make Git run programs (for ' +
        'example, hooks), and whoever owns this one can change that ' +
        'configuration. Only trust it if you trust its owner.\n\n' +
        'This adds it to the list of safe directories in your global Git ' +
        'configuration by running:\n\n' +
        `git config --global --add safe.directory ${this.unsafePath}`
    };
  }

  protected async recordTrust() {
    await this.setConfig('safe.directory', this.unsafePath, {
      global: true,
      add: true
    });
  }
}

State.register(UntrustedOwner);
