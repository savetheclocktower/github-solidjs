'use strict';

var solid = require('../../solid.js');
var lib_controllers_multiFilePatchController = require('./multi-file-patch-controller.js');
require('path');
require('../atom-environment.js');
require('../../composite-git-strategy.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('./comment-gutter-decoration-controller.js');
require('../items/reviews-item.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../../keystroke.js');
require('../atom/tooltip.js');

function ChangedFileController(props) {
  const surface = () => {
    if (!props.stagingStatus) return;
    props.surfaceFileAtPath(props.relPath, props.stagingStatus);
  };
  return (// Wait until the patch exists so that we don't have to pass the optional
    // nature of `multiFilePatch` any further down the line.
    solid.createComponent(solid.Show, {
      get when() {
        return props.multiFilePatch;
      },
      get children() {
        return solid.createComponent(lib_controllers_multiFilePatchController, solid.mergeProps({
          surface: surface
        }, props, {
          get multiFilePatch() {
            return props.multiFilePatch;
          }
        }));
      }
    })
  );
}

module.exports = ChangedFileController;
