// TODO: Transpile these such that they wind up in a separate directory.
import { execFile } from 'child_process';
import * as fs from 'fs';

import {
  LoginStrategy,
  LoginStrategyConstructor
} from '../models/github-login-model';

if (typeof atom === 'undefined') {
  // @ts-ignore Skeleton
  global.atom = {
    inSpecMode() {
      return !!process.env.ATOM_GITHUB_SPEC_MODE;
    },
    inDevMode() {
      return false;
    }
  };
}

// No token available in your OS keychain.
export const UNAUTHENTICATED = Symbol('UNAUTHENTICATED');

// The token in your keychain isn't granted all of the required OAuth scopes.
export const INSUFFICIENT = Symbol('INSUFFICIENT');

// The token in your keychain is not accepted by GitHub.
export const UNAUTHORIZED = Symbol('UNAUTHORIZED');

export type PasswordOutcome =
  typeof UNAUTHENTICATED | typeof INSUFFICIENT | typeof UNAUTHORIZED;

export class KeytarStrategy implements LoginStrategy {
  static get keytar(): typeof import('keytar') {
    // Native module; load lazily so a broken build can't break package load.
    //
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('keytar');
  }

  static async isValid() {
    // Allow for disabling Keytar on problematic CI environments
    if (process.env.ATOM_GITHUB_DISABLE_KEYTAR) {
      return false;
    }

    const keytar = this.keytar;

    try {
      const rand = Math.floor(Math.random() * 10e20).toString(16);
      await keytar.setPassword('atom-test-service', rand, rand);
      const pass = await keytar.getPassword('atom-test-service', rand);
      const success = pass === rand;
      keytar.deletePassword('atom-test-service', rand);
      return success;
    } catch (err) {
      return false;
    }
  }

  async getPassword(service: string, account: string) {
    const password = await KeytarStrategy.keytar.getPassword(service, account);
    return password !== null ? password : UNAUTHENTICATED;
  }

  replacePassword(
    service: string,
    account: string,
    password: string
  ): Promise<void> {
    return KeytarStrategy.keytar.setPassword(service, account, password);
  }

  deletePassword(service: string, account: string) {
    return KeytarStrategy.keytar.deletePassword(service, account);
  }
}

export class SecurityBinaryStrategy implements LoginStrategy {
  static isValid() {
    return process.platform === 'darwin';
  }

  async getPassword(service: string, account: string) {
    try {
      const password = await this.exec([
        'find-generic-password',
        '-s',
        service,
        '-a',
        account,
        '-w'
      ]);
      return password.trim() || UNAUTHENTICATED;
    } catch (err) {
      return UNAUTHENTICATED;
    }
  }

  replacePassword(service: string, account: string, newPassword: string) {
    return this.exec([
      'add-generic-password',
      '-s',
      service,
      '-a',
      account,
      '-w',
      newPassword,
      '-U'
    ]);
  }

  deletePassword(service: string, account: string) {
    return this.exec(['delete-generic-password', '-s', service, '-a', account]);
  }

  exec(securityArgs: string[], { binary } = { binary: 'security' }) {
    return new Promise<string>((resolve, reject) => {
      execFile(binary, securityArgs, (error, stdout) => {
        if (error) {
          return reject(error);
        }
        return resolve(stdout);
      });
    });
  }
}

export class InMemoryStrategy {
  static isValid() {
    return true;
  }

  passwordsByService = new Map<string, Map<string, string>>();

  constructor() {
    if (!atom.inSpecMode()) {
      console.warn(
        'Using an InMemoryStrategy strategy for storing tokens. ' +
          'The tokens will only be stored for the current window.'
      );
    }
  }

  getPassword(service: string, account: string) {
    const passwords = this.passwordsByService.get(service) || new Map();
    const password = passwords.get(account);
    return password || UNAUTHENTICATED;
  }

  replacePassword(service: string, account: string, newPassword: string) {
    const passwords = this.passwordsByService.get(service) || new Map();
    passwords.set(account, newPassword);
    this.passwordsByService.set(service, passwords);
  }

  deletePassword(service: string, account: string) {
    const passwords = this.passwordsByService.get(service);
    if (passwords) {
      passwords.delete(account);
    }
  }
}

export class FileStrategy {
  filePath: string | undefined;

  static isValid() {
    if (!atom.inSpecMode() && !atom.inDevMode()) {
      return false;
    }

    return Boolean(process.env.ATOM_GITHUB_KEYTAR_FILE);
  }

  constructor() {
    this.filePath = process.env.ATOM_GITHUB_KEYTAR_FILE;

    if (!atom.inSpecMode()) {
      console.warn(
        'Using a FileStrategy strategy for storing tokens. ' +
          'The tokens will be stored %cin the clear%c in a file at %s. ' +
          "You probably shouldn't use real credentials while this strategy is in use. " +
          'Unset ATOM_GITHUB_KEYTAR_FILE_STRATEGY to disable it.',
        'color: red; font-weight: bold; font-style: italic',
        'color: black; font-weight: normal; font-style: normal',
        this.filePath
      );
    }
  }

  async getPassword(service: string, account: string) {
    const payload = await this.load();
    const forService = payload[service];
    if (forService === undefined) {
      return UNAUTHENTICATED;
    }
    const passwd = forService[account];
    if (passwd === undefined) {
      return UNAUTHENTICATED;
    }
    return passwd;
  }

  replacePassword(service: string, account: string, password: string) {
    return this.modify((payload) => {
      let forService = payload[service];
      if (forService === undefined) {
        forService = {};
        payload[service] = forService;
      }
      forService[account] = password;
    });
  }

  deletePassword(service: string, account: string) {
    return this.modify((payload) => {
      const forService = payload[service];
      if (forService === undefined) {
        return;
      }
      delete forService[account];
      if (Object.keys(forService).length === 0) {
        delete payload[service];
      }
    });
  }

  load(): any {
    if (!FileStrategy.isValid()) {
      throw new Error('No file to read');
    }
    return new Promise((resolve, reject) => {
      fs.readFile(this.filePath!, 'utf8', (err, content) => {
        if (err && err.code === 'ENOENT') {
          return resolve({});
        }
        if (err) {
          return reject(err);
        }
        return resolve(JSON.parse(content));
      });
    });
  }

  save(payload: any) {
    if (!FileStrategy.isValid()) {
      throw new Error('No file to read');
    }
    return new Promise<void>((resolve, reject) => {
      fs.writeFile(this.filePath!, JSON.stringify(payload), 'utf8', (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async modify(callback: (payload: any) => unknown) {
    const payload = await this.load();
    callback(payload);
    await this.save(payload);
  }
}

const strategies: LoginStrategyConstructor[] = [
  FileStrategy,
  KeytarStrategy,
  SecurityBinaryStrategy,
  InMemoryStrategy
];
let ValidStrategy: LoginStrategyConstructor | null = null;

export async function createStrategy() {
  if (ValidStrategy) {
    return new ValidStrategy();
  }

  for (let i = 0; i < strategies.length; i++) {
    const strat = strategies[i];
    // Specs must never read or write the real system keychain.
    if (
      atom.inSpecMode() &&
      (strat === KeytarStrategy || strat === SecurityBinaryStrategy)
    ) {
      continue;
    }
    const isValid = await strat.isValid();
    if (isValid) {
      ValidStrategy = strat;
      break;
    }
  }
  if (!ValidStrategy) {
    throw new Error(
      'None of the listed keytar strategies returned true for `isValid`'
    );
  }
  return new ValidStrategy();
}
