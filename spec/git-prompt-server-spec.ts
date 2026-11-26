import { ChildProcess, execFile } from 'child_process';
import * as fs from 'fs-extra';
import * as path from 'path';

import GitPromptServer from '../lib/git-prompt-server';
import GitTempDir from '../lib/git-temp-dir';
import { fileExists, getAtomHelperPath } from '../lib/helpers';

import { assert } from './helpers';

type Query = { prompt: string; includeUsername: boolean };
type Answer = { username?: string; password?: string; remember?: boolean };

// Specs run from `dist/spec`, so package files are found relative to that.
const PACKAGE_ROOT = path.resolve(__dirname, '..', '..');

describe('GitPromptServer', () => {
  let electronEnv: Record<string, string>;
  let tempDir: GitTempDir;

  beforeEach(async () => {
    jasmine.useRealClock();
    tempDir = new GitTempDir();
    await tempDir.ensure();

    electronEnv = {
      ELECTRON_RUN_AS_NODE: '1',
      ELECTRON_NO_ATTACH_CONSOLE: '1',
      ATOM_GITHUB_KEYTAR_FILE: tempDir.getScriptPath('fake-keytar'),
      ATOM_GITHUB_DUGITE_PATH: require.resolve('dugite'),
      ATOM_GITHUB_KEYTAR_STRATEGY_PATH: require.resolve(
        path.join(__dirname, '..', 'lib', 'shared', 'keytar-strategy')
      ),
      ATOM_GITHUB_ORIGINAL_PATH: process.env.PATH ?? '',
      ATOM_GITHUB_WORKDIR_PATH: PACKAGE_ROOT,
      ATOM_GITHUB_SPEC_MODE: 'true',
      GIT_TRACE: 'true',
      GIT_TERMINAL_PROMPT: '0'
    };
  });

  afterEach(async () => {
    await tempDir.dispose();
  });

  /**
   * Runs a helper script under Pulsar's Node. A failure is rethrown with the
   * script's stderr, since that's where the reason will be.
   */
  let runHelper = (args: string[], feed: (child: ChildProcess) => void) =>
    new Promise<string>((resolve, reject) => {
      let child = execFile(
        getAtomHelperPath(),
        args,
        { env: electronEnv },
        (err, stdout, stderr) => {
          if (err) {
            reject(new Error(`${err.message}\nSTDERR:\n${stderr}`));
          } else {
            resolve(stdout);
          }
        }
      );
      feed(child);
    });

  let readKeytar = async () =>
    JSON.parse(
      await fs.readFile(tempDir.getScriptPath('fake-keytar'), {
        encoding: 'utf8'
      })
    );

  describe('credential helper', () => {
    let server: GitPromptServer;

    beforeEach(() => {
      server = new GitPromptServer(tempDir);
    });

    afterEach(async () => {
      await server.terminate();
    });

    let runCredentialScript = async (
      command: 'get' | 'store' | 'erase',
      queryHandler: (query: Query) => Answer,
      lines: string[],
      { terminatingBlankLine = true } = {}
    ) => {
      await server.start(queryHandler as never);
      return runHelper(
        [tempDir.getCredentialHelperJs(), server.getAddress(), command],
        (child) => {
          for (let line of lines) child.stdin!.write(line);
          child.stdin!.end(terminatingBlankLine ? '\n' : undefined);
        }
      );
    };

    it('prompts for user input and writes collected credentials to stdout', async () => {
      let queried: Query | null = null;

      let stdout = await runCredentialScript(
        'get',
        (query) => {
          queried = query;
          return {
            username: 'old-man-from-scene-24',
            password: 'Green. I mean blue! AAAhhhh...',
            remember: false
          };
        },
        ['protocol=https\n', 'host=what-is-your-favorite-color.com\n']
      );

      assert.strictEqual(
        queried!.prompt,
        'Please enter your credentials for https://what-is-your-favorite-color.com'
      );
      assert.isTrue(queried!.includeUsername);

      assert.strictEqual(
        stdout,
        'protocol=https\nhost=what-is-your-favorite-color.com\n' +
          'username=old-man-from-scene-24\npassword=Green. I mean blue! AAAhhhh...\n' +
          'quit=true\n'
      );

      assert.isFalse(await fileExists(tempDir.getScriptPath('remember')));
    });

    it('preserves a provided username', async () => {
      let queried: Query | null = null;

      let stdout = await runCredentialScript(
        'get',
        (query) => {
          queried = query;
          return { password: '42', remember: false };
        },
        [
          'protocol=https\n',
          'host=ultimate-answer.com\n',
          'username=dent-arthur-dent\n'
        ]
      );

      assert.strictEqual(
        queried!.prompt,
        'Please enter your credentials for https://dent-arthur-dent@ultimate-answer.com'
      );
      assert.isFalse(queried!.includeUsername);

      assert.strictEqual(
        stdout,
        'protocol=https\nhost=ultimate-answer.com\n' +
          'username=dent-arthur-dent\npassword=42\n' +
          'quit=true\n'
      );
    });

    it('parses input without the terminating blank line', async () => {
      let stdout = await runCredentialScript(
        'get',
        () => ({
          username: 'old-man-from-scene-24',
          password: 'Green. I mean blue! AAAhhhh...',
          remember: false
        }),
        ['protocol=https\n', 'host=what-is-your-favorite-color.com\n'],
        { terminatingBlankLine: false }
      );

      assert.strictEqual(
        stdout,
        'protocol=https\nhost=what-is-your-favorite-color.com\n' +
          'username=old-man-from-scene-24\npassword=Green. I mean blue! AAAhhhh...\n' +
          'quit=true\n'
      );
    });

    it('creates a flag file if remember is set to true', async () => {
      await runCredentialScript(
        'get',
        () => ({
          username: 'old-man-from-scene-24',
          password: 'Green. I mean blue! AAAhhhh...',
          remember: true
        }),
        ['protocol=https\n', 'host=what-is-your-favorite-color.com\n']
      );

      assert.isTrue(await fileExists(tempDir.getScriptPath('remember')));
    });

    it('uses matching credentials from keytar if available without prompting', async () => {
      let called = false;
      await fs.writeFile(
        tempDir.getScriptPath('fake-keytar'),
        JSON.stringify({
          'atom-github-git @ https://what-is-your-favorite-color.com': {
            'old-man-from-scene-24': 'swordfish',
            'github.com': 'nope'
          },
          'atom-github-git @ https://github.com': {
            'old-man-from-scene-24': 'nope'
          }
        }),
        { encoding: 'utf8' }
      );

      let stdout = await runCredentialScript(
        'get',
        () => {
          called = true;
          return {};
        },
        [
          'protocol=https\n',
          'host=what-is-your-favorite-color.com\n',
          'username=old-man-from-scene-24'
        ]
      );

      assert.isFalse(called);
      assert.strictEqual(
        stdout,
        'protocol=https\nhost=what-is-your-favorite-color.com\n' +
          'username=old-man-from-scene-24\npassword=swordfish\n' +
          'quit=true\n'
      );
    });

    it('uses a default username for the appropriate host if one is available', async () => {
      let called = false;
      await fs.writeFile(
        tempDir.getScriptPath('fake-keytar'),
        JSON.stringify({
          'atom-github-git-meta @ https://what-is-your-favorite-color.com': {
            username: 'old-man-from-scene-24'
          },
          'atom-github-git @ https://what-is-your-favorite-color.com': {
            'old-man-from-scene-24': 'swordfish',
            'github.com': 'nope'
          },
          'atom-github-git-meta @ https://github.com': {
            username: 'nah'
          },
          'atom-github-git @ https://github.com': {
            'old-man-from-scene-24': 'nope'
          }
        }),
        { encoding: 'utf8' }
      );

      let stdout = await runCredentialScript(
        'get',
        () => {
          called = true;
          return {};
        },
        ['protocol=https\n', 'host=what-is-your-favorite-color.com\n']
      );

      assert.isFalse(called);
      assert.strictEqual(
        stdout,
        'protocol=https\nhost=what-is-your-favorite-color.com\n' +
          'username=old-man-from-scene-24\npassword=swordfish\n' +
          'quit=true\n'
      );
    });

    it('uses credentials from the GitHub tab if available', async () => {
      let called = false;
      await fs.writeFile(
        tempDir.getScriptPath('fake-keytar'),
        JSON.stringify({
          'atom-github': {
            'https://what-is-your-favorite-color.com': 'swordfish'
          }
        }),
        { encoding: 'utf8' }
      );

      let stdout = await runCredentialScript(
        'get',
        () => {
          called = true;
          return {};
        },
        [
          'protocol=https\n',
          'host=what-is-your-favorite-color.com\n',
          'username=old-man-from-scene-24\n'
        ]
      );

      assert.isFalse(called);
      assert.strictEqual(
        stdout,
        'protocol=https\nhost=what-is-your-favorite-color.com\n' +
          'username=old-man-from-scene-24\npassword=swordfish\n' +
          'quit=true\n'
      );
    });

    it('stores credentials in keytar if a flag file is present', async () => {
      let called = false;
      await fs.writeFile(tempDir.getScriptPath('remember'), '', {
        encoding: 'utf8'
      });

      await runCredentialScript(
        'store',
        () => {
          called = true;
          return {};
        },
        [
          'protocol=https\n',
          'host=what-is-your-favorite-color.com\n',
          'username=old-man-from-scene-24\n',
          'password=shhhh'
        ]
      );

      assert.isFalse(called);
      assert.deepEqual(await readKeytar(), {
        'atom-github-git-meta @ https://what-is-your-favorite-color.com': {
          username: 'old-man-from-scene-24'
        },
        'atom-github-git @ https://what-is-your-favorite-color.com': {
          'old-man-from-scene-24': 'shhhh'
        }
      });
    });

    it('forgets stored credentials from keytar if authentication fails', async () => {
      await fs.writeFile(
        tempDir.getScriptPath('fake-keytar'),
        JSON.stringify({
          'atom-github-git @ https://what-is-your-favorite-color.com': {
            'old-man-from-scene-24': 'shhhh',
            'someone-else': 'untouched'
          },
          'atom-github-git @ https://github.com': {
            'old-man-from-scene-24': 'untouched'
          }
        }),
        { encoding: 'utf8' }
      );

      await runCredentialScript('erase', () => ({}), [
        'protocol=https\n',
        'host=what-is-your-favorite-color.com\n',
        'username=old-man-from-scene-24\n',
        'password=shhhh'
      ]);

      assert.deepEqual(await readKeytar(), {
        'atom-github-git @ https://what-is-your-favorite-color.com': {
          'someone-else': 'untouched'
        },
        'atom-github-git @ https://github.com': {
          'old-man-from-scene-24': 'untouched'
        }
      });
    });
  });

  describe('askpass helper', () => {
    it('prompts for user input and writes the response to stdout', async () => {
      let queried: Query | null = null;
      let server = new GitPromptServer(tempDir);
      await server.start(((query: Query) => {
        queried = query;
        return { password: "What's 'updog'?" };
      }) as never);

      try {
        let stdout = await runHelper(
          [
            tempDir.getAskPassJs(),
            server.getAddress(),
            'Please enter your password for "updog"'
          ],
          () => {}
        );

        assert.strictEqual(stdout, "What's 'updog'?");
        assert.strictEqual(
          queried!.prompt,
          'Please enter your password for "updog"'
        );
        assert.isFalse(queried!.includeUsername);
      } finally {
        await server.terminate();
      }
    });
  });
});
