'use strict';

var lib_models_commandConfig = require('../../lib/models/command-config.js');
var spec_helpers = require('../helpers.js');
require('crypto');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');

describe('command-config', function () {
  describe('parseConfigList', function () {
    it('reads scopes, keys and values', function () {
      const output = ['global', 'user.name\nSome Body', 'local', 'core.fsmonitor\n/path/to/hook', 'worktree', 'core.editor\nvim', ''].join('\0');
      spec_helpers.assert.deepEqual(lib_models_commandConfig.parseConfigList(output), [{
        scope: 'global',
        key: 'user.name',
        value: 'Some Body'
      }, {
        scope: 'local',
        key: 'core.fsmonitor',
        value: '/path/to/hook'
      }, {
        scope: 'worktree',
        key: 'core.editor',
        value: 'vim'
      }]);
    });
    it('reads a key with no value as null', function () {
      spec_helpers.assert.deepEqual(lib_models_commandConfig.parseConfigList('local\0core.bare\0'), [{
        scope: 'local',
        key: 'core.bare',
        value: null
      }]);
    });
    it('keeps newlines inside a value', function () {
      spec_helpers.assert.deepEqual(lib_models_commandConfig.parseConfigList('local\0alias.x\n!a\nb\0'), [{
        scope: 'local',
        key: 'alias.x',
        value: '!a\nb'
      }]);
    });
    it('reads empty output as no entries', function () {
      spec_helpers.assert.deepEqual(lib_models_commandConfig.parseConfigList(''), []);
    });
  });
  describe('findCommandConfig', function () {
    const local = (key, value) => ({
      scope: 'local',
      key,
      value
    });
    it('finds settings that run programs during routine operations', function () {
      const entries = [local('core.fsmonitor', '/path/to/hook'), local('filter.evil.clean', 'evil clean'), local('filter.evil.smudge', 'evil smudge'), local('filter.evil.process', 'evil process'), local('diff.evil.textconv', 'evil textconv'), local('diff.evil.command', 'evil command'), local('diff.external', 'evil external')];
      spec_helpers.assert.lengthOf(lib_models_commandConfig.findCommandConfig(entries), entries.length);
    });
    it('ignores settings that run nothing, or only on request', function () {
      const entries = [local('user.name', 'Some Body'), local('core.hooksPath', '.husky/_'), local('core.sshCommand', 'ssh -i key'), local('core.pager', 'less'), local('core.editor', 'vim'), local('credential.helper', 'store'), local('merge.ours.driver', 'true'), local('filter.lfs.required', 'true')];
      spec_helpers.assert.deepEqual(lib_models_commandConfig.findCommandConfig(entries), []);
    });
    it("treats a boolean core.fsmonitor as Git's own monitor, not a program", function () {
      for (const value of ['true', 'false', 'yes', 'off', '0', '1', '', null]) {
        spec_helpers.assert.deepEqual(lib_models_commandConfig.findCommandConfig([local('core.fsmonitor', value)]), [], `core.fsmonitor = ${value}`);
      }
    });
    it('ignores case in section and variable names', function () {
      const entries = [local('Core.FSMonitor', '/path/to/hook'), local('Filter.LFS.Clean', 'evil')];
      spec_helpers.assert.lengthOf(lib_models_commandConfig.findCommandConfig(entries), 2);
    });
    it("only looks at the repository's own settings", function () {
      const entries = [{
        scope: 'system',
        key: 'filter.a.clean',
        value: 'a'
      }, {
        scope: 'global',
        key: 'filter.b.clean',
        value: 'b'
      }, {
        scope: 'command',
        key: 'filter.c.clean',
        value: 'c'
      }, {
        scope: 'worktree',
        key: 'filter.d.clean',
        value: 'd'
      }, {
        scope: 'local',
        key: 'filter.e.clean',
        value: 'e'
      }];
      spec_helpers.assert.deepEqual(lib_models_commandConfig.findCommandConfig(entries), [{
        key: 'filter.d.clean',
        value: 'd'
      }, {
        key: 'filter.e.clean',
        value: 'e'
      }]);
    });
  });
  describe('fingerprintCommandConfig', function () {
    const a = {
      key: 'core.fsmonitor',
      value: '/hook'
    };
    const b = {
      key: 'filter.x.clean',
      value: 'x'
    };
    it('does not depend on the order of the settings', function () {
      spec_helpers.assert.strictEqual(lib_models_commandConfig.fingerprintCommandConfig([a, b]), lib_models_commandConfig.fingerprintCommandConfig([b, a]));
    });
    it('changes when a value changes', function () {
      spec_helpers.assert.notStrictEqual(lib_models_commandConfig.fingerprintCommandConfig([a, b]), lib_models_commandConfig.fingerprintCommandConfig([a, {
        ...b,
        value: 'y'
      }]));
    });
    it('changes when a setting is added', function () {
      spec_helpers.assert.notStrictEqual(lib_models_commandConfig.fingerprintCommandConfig([a]), lib_models_commandConfig.fingerprintCommandConfig([a, b]));
    });
    it('tells a key from its value', function () {
      spec_helpers.assert.notStrictEqual(lib_models_commandConfig.fingerprintCommandConfig([{
        key: 'a.b',
        value: 'c'
      }]), lib_models_commandConfig.fingerprintCommandConfig([{
        key: 'a',
        value: 'b.c'
      }]));
    });
  });
});
