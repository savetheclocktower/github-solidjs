'use strict';

var solid = require('../../solid.js');
var lib_atom_commands = require('../../lib/atom/commands.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../lib/atom-environment.js');
require('../../lib/solid-setup.js');
require('../../web.js');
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
require('../../lib/models/command-config.js');
require('crypto');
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
require('../../index5.js');
require('../../index3.js');

// Port change: a target that arrives later is an accessor-backed prop (here a
// signal) instead of a RefHolder.
describe('Commands', () => {
  it('registers commands on mount and unregisters them on unmount', () => {
    let callback1 = jasmine.createSpy('callback1');
    let callback2 = jasmine.createSpy('callback2');
    let element = document.createElement('div');
    let [both, setBoth] = solid.createSignal(true);
    let {
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_commands.default, {
      target: element,
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "github:do-thing1",
          callback: callback1
        }), solid.createComponent(solid.Show, {
          get when() {
            return both();
          },
          get children() {
            return solid.createComponent(lib_atom_commands.Command, {
              command: "github:do-thing2",
              callback: callback2
            });
          }
        })];
      }
    }));
    atom.commands.dispatch(element, 'github:do-thing1');
    spec_helpers.assert.strictEqual(callback1.callCount, 1);
    atom.commands.dispatch(element, 'github:do-thing2');
    spec_helpers.assert.strictEqual(callback2.callCount, 1);
    setBoth(false);
    callback1.reset();
    callback2.reset();
    atom.commands.dispatch(element, 'github:do-thing1');
    spec_helpers.assert.strictEqual(callback1.callCount, 1);
    atom.commands.dispatch(element, 'github:do-thing2');
    spec_helpers.assert.strictEqual(callback2.callCount, 0);
    unmount();
    callback1.reset();
    atom.commands.dispatch(element, 'github:do-thing1');
    spec_helpers.assert.strictEqual(callback1.callCount, 0);
  });
  it('updates commands when props change', () => {
    let element = document.createElement('div');
    let callback1 = jasmine.createSpy('callback1');
    let callback2 = jasmine.createSpy('callback2');
    let [command, setCommand] = solid.createSignal({
      name: 'user:command1',
      callback: callback1
    });
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_commands.default, {
      target: element,
      get children() {
        return solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return command().name;
          },
          get callback() {
            return command().callback;
          }
        });
      }
    }));
    atom.commands.dispatch(element, 'user:command1');
    spec_helpers.assert.strictEqual(callback1.callCount, 1);
    setCommand({
      name: 'user:command2',
      callback: callback2
    });
    callback1.reset();
    atom.commands.dispatch(element, 'user:command1');
    spec_helpers.assert.strictEqual(callback1.callCount, 0);
    spec_helpers.assert.strictEqual(callback2.callCount, 0);
    atom.commands.dispatch(element, 'user:command2');
    spec_helpers.assert.strictEqual(callback1.callCount, 0);
    spec_helpers.assert.strictEqual(callback2.callCount, 1);
  });
  it('registers once a target that arrives later is set', () => {
    let callback = jasmine.createSpy('callback');
    let [target, setTarget] = solid.createSignal();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_commands.default, {
      get target() {
        return target();
      },
      get children() {
        return solid.createComponent(lib_atom_commands.Command, {
          command: "github:do-thing",
          callback: callback
        });
      }
    }));
    let element = document.createElement('div');
    atom.commands.dispatch(element, 'github:do-thing');
    spec_helpers.assert.isFalse(callback.wasCalled);
    setTarget(element);
    atom.commands.dispatch(element, 'github:do-thing');
    spec_helpers.assert.isTrue(callback.wasCalled);
  });
});
