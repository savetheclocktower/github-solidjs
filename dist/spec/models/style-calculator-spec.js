'use strict';

var index = require('../../index-TiRHOGwH.js');
var eventKit = require('../../event-kit-C8-2dERA.js');
var lib_models_styleCalculator = require('../../lib/models/style-calculator.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('atom');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../helpers-DimZuspN.js');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../../lib/views/loading-view.js');
require('../../lib/models/author.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/models/model-observer.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/worker-manager.js');
require('querystring');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../lib/models/discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../utils.js');

// import { Emitter, StyleManager } from 'atom';
describe('StyleCalculator', () => {
  it('updates a stylesheet based on configuration', () => {
    const configChangeCallbacks = {};
    spyOn(atom.styles, 'addStyleSheet');
    const configMock = {
      onDidChange: jasmine.createSpy('onDidChange').andCallFake((configKey, callback) => {
        configChangeCallbacks[configKey] = callback;
        return new eventKit.eventKitExports.Disposable(() => {});
      }),
      get: configKey => `config-val-${configKey}`
    };
    const expectedCss = index.dedent`
      .my-thing {
        config1: config-val-config1;
        config2: config-val-config2;
      }
    `.trim();
    const styleCalculator = new lib_models_styleCalculator(atom.styles, configMock);
    styleCalculator.startWatching('my-source-path', ['config1', 'config2'], config => {
      return index.dedent`
          .my-thing {
            config1: ${config.get('config1')};
            config2: ${config.get('config2')};
          }
        `.trim();
    });
    spec_helpers.assert.deepEqual(Object.keys(configChangeCallbacks), ['config1', 'config2']);
    spec_helpers.assert.equal(atom.styles.addStyleSheet.callCount, 1);
    let args = atom.styles.addStyleSheet.argsForCall?.[0];
    spec_helpers.assert.deepEqual(args, [expectedCss, {
      sourcePath: 'my-source-path',
      priority: 0
    }]);
    configChangeCallbacks.config1();
    spec_helpers.assert.equal(atom.styles.addStyleSheet.callCount, 2);
    spec_helpers.assert.deepEqual(atom.styles.addStyleSheet.argsForCall?.[1], [expectedCss, {
      sourcePath: 'my-source-path',
      priority: 0
    }]);
    configChangeCallbacks.config2();
    spec_helpers.assert.equal(atom.styles.addStyleSheet.callCount, 3);
    spec_helpers.assert.deepEqual(atom.styles.addStyleSheet.argsForCall?.[2], [expectedCss, {
      sourcePath: 'my-source-path',
      priority: 0
    }]);
  });
});
