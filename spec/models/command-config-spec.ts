import {
  ConfigEntry,
  findCommandConfig,
  fingerprintCommandConfig,
  parseConfigList
} from '../../lib/models/command-config';
import { assert } from '../helpers';

describe('command-config', function () {
  describe('parseConfigList', function () {
    it('reads scopes, keys and values', function () {
      const output = [
        'global', 'user.name\nSome Body',
        'local', 'core.fsmonitor\n/path/to/hook',
        'worktree', 'core.editor\nvim',
        ''
      ].join('\0');
      assert.deepEqual(parseConfigList(output), [
        { scope: 'global', key: 'user.name', value: 'Some Body' },
        { scope: 'local', key: 'core.fsmonitor', value: '/path/to/hook' },
        { scope: 'worktree', key: 'core.editor', value: 'vim' }
      ]);
    });

    it('reads a key with no value as null', function () {
      assert.deepEqual(parseConfigList('local\0core.bare\0'), [
        { scope: 'local', key: 'core.bare', value: null }
      ]);
    });

    it('keeps newlines inside a value', function () {
      assert.deepEqual(parseConfigList('local\0alias.x\n!a\nb\0'), [
        { scope: 'local', key: 'alias.x', value: '!a\nb' }
      ]);
    });

    it('reads empty output as no entries', function () {
      assert.deepEqual(parseConfigList(''), []);
    });
  });

  describe('findCommandConfig', function () {
    const local = (key: string, value: string | null): ConfigEntry => ({
      scope: 'local',
      key,
      value
    });

    it('finds settings that run programs during routine operations', function () {
      const entries = [
        local('core.fsmonitor', '/path/to/hook'),
        local('filter.evil.clean', 'evil clean'),
        local('filter.evil.smudge', 'evil smudge'),
        local('filter.evil.process', 'evil process'),
        local('diff.evil.textconv', 'evil textconv'),
        local('diff.evil.command', 'evil command'),
        local('diff.external', 'evil external')
      ];
      assert.lengthOf(findCommandConfig(entries), entries.length);
    });

    it('ignores settings that run nothing, or only on request', function () {
      const entries = [
        local('user.name', 'Some Body'),
        local('core.hooksPath', '.husky/_'),
        local('core.sshCommand', 'ssh -i key'),
        local('core.pager', 'less'),
        local('core.editor', 'vim'),
        local('credential.helper', 'store'),
        local('merge.ours.driver', 'true'),
        local('filter.lfs.required', 'true')
      ];
      assert.deepEqual(findCommandConfig(entries), []);
    });

    it("treats a boolean core.fsmonitor as Git's own monitor, not a program", function () {
      for (const value of ['true', 'false', 'yes', 'off', '0', '1', '', null]) {
        assert.deepEqual(
          findCommandConfig([local('core.fsmonitor', value)]),
          [],
          `core.fsmonitor = ${value}`
        );
      }
    });

    it('ignores case in section and variable names', function () {
      const entries = [
        local('Core.FSMonitor', '/path/to/hook'),
        local('Filter.LFS.Clean', 'evil')
      ];
      assert.lengthOf(findCommandConfig(entries), 2);
    });

    it("only looks at the repository's own settings", function () {
      const entries: ConfigEntry[] = [
        { scope: 'system', key: 'filter.a.clean', value: 'a' },
        { scope: 'global', key: 'filter.b.clean', value: 'b' },
        { scope: 'command', key: 'filter.c.clean', value: 'c' },
        { scope: 'worktree', key: 'filter.d.clean', value: 'd' },
        { scope: 'local', key: 'filter.e.clean', value: 'e' }
      ];
      assert.deepEqual(findCommandConfig(entries), [
        { key: 'filter.d.clean', value: 'd' },
        { key: 'filter.e.clean', value: 'e' }
      ]);
    });
  });

  describe('fingerprintCommandConfig', function () {
    const a = { key: 'core.fsmonitor', value: '/hook' };
    const b = { key: 'filter.x.clean', value: 'x' };

    it('does not depend on the order of the settings', function () {
      assert.strictEqual(
        fingerprintCommandConfig([a, b]),
        fingerprintCommandConfig([b, a])
      );
    });

    it('changes when a value changes', function () {
      assert.notStrictEqual(
        fingerprintCommandConfig([a, b]),
        fingerprintCommandConfig([a, { ...b, value: 'y' }])
      );
    });

    it('changes when a setting is added', function () {
      assert.notStrictEqual(
        fingerprintCommandConfig([a]),
        fingerprintCommandConfig([a, b])
      );
    });

    it('tells a key from its value', function () {
      assert.notStrictEqual(
        fingerprintCommandConfig([{ key: 'a.b', value: 'c' }]),
        fingerprintCommandConfig([{ key: 'a', value: 'b.c' }])
      );
    });
  });
});
