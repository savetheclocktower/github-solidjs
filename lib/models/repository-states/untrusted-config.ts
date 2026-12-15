import type { CommandConfigEntry } from '../command-config';
import Repository from '../repository';

import State from './state';
import Untrusted from './untrusted';

export interface UntrustedConfigPayload {
  /** The repository's git directory, as trust is recorded against it. */
  gitDir: string;
  /** Digest of `entries`; see `fingerprintCommandConfig`. */
  fingerprint: string;
  /** The settings that can make Git run a program. */
  entries: CommandConfigEntry[];
}

/**
 * The repository's own config can make Git run programs during the package's
 * routine operations (`core.fsmonitor`, for instance, runs on every `status`),
 * and the user hasn't trusted these settings. Git itself would happily run
 * them; the package won't, because a repository that arrives as an archive or
 * a copied folder brings its config along, chosen by whoever made it.
 *
 * Trusting it records the repository and a fingerprint of these settings in
 * the `TrustedRepositoryStore`. If the settings change, it needs trust again.
 */
export default class UntrustedConfig extends Untrusted {
  payload: UntrustedConfigPayload;

  constructor(repository: Repository, payload: UntrustedConfigPayload) {
    super(repository);
    this.payload = payload;
  }

  getUnsafePath() {
    return this.workdir();
  }

  getUnsafeRisk() {
    const settings = this.payload.entries
      .map(({ key, value }) => `${key} = ${value ?? '(no value)'}`)
      .join('\n');
    return {
      summary:
        'has settings that make Git run programs. The GitHub package won’t ' +
        'run Git in it until you trust it.',
      detail:
        'This repository’s configuration tells Git to run programs during ' +
        'everyday operations, like checking for changes:\n\n' +
        `${settings}\n\n` +
        'A repository’s configuration comes along when it’s shared as an ' +
        'archive or a copied folder, so whoever made it chose these ' +
        'settings. Only trust it if you trust where it came from.\n\n' +
        'If these settings change, you’ll be asked again.'
    };
  }

  protected async recordTrust() {
    const store = this.repository.trustStore;
    if (!store) {
      throw new Error('There is nowhere to record trust in this repository.');
    }
    await store.trust(this.payload.gitDir, this.payload.fingerprint);
  }
}

State.register(UntrustedConfig);
