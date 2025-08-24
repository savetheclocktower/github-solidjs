'use strict';

var solid = require('../../solid.js');
var lib_atom_paneItem = require('../atom/pane-item.js');
var lib_containers_commitDetailContainer = require('../containers/commit-detail-container.js');
require('../../web.js');
require('atom');
require('../../event-kit.js');
require('./stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('../../index5.js');
require('../atom/commands.js');
require('../../worker-manager.js');
require('electron');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');

function CommitDetailItemView(props) {
  // TODO: Somehow, somewhere, an embedded TextEditor is created or assigned. I
  // hate this.
  const paneItemContextValue = solid.useContext(lib_atom_paneItem.PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must descend from PaneItem');
  }
  const {
    params
  } = paneItemContextValue;
  const workingDirectory = () => params.workingDirectory;
  const sha = () => params.sha;
  const repository = () => {
    return props.workdirContextPool.getContext(params.workingDirectory).getRepository();
  };
  lib_atom_paneItem.useOverridePaneItem({
    ...CommitDetailItem.OVERRIDES,
    getWorkingDirectory() {
      return workingDirectory();
    }
    // TODO
    // serialize () {
    //   return {
    //     deserializer: 'github-solidjs:CommitPreviewItemView',
    //     uri: this.getURI()
    //   };
    // }
  });
  // let shouldFocus = true;
  // TODO: Destroy? Event emitter? I think this is all overkill.
  return solid.createComponent(lib_containers_commitDetailContainer, solid.mergeProps(props, {
    itemType: "CommitDetailItem",
    get repository() {
      return repository();
    },
    get workingDirectory() {
      return workingDirectory();
    },
    get sha() {
      return sha();
    }
  }));
}
const CommitDetailItem = {
  URI_PATTERN: 'atomx-github-solidjs://commit-detail?workdir={workingDirectory}&sha={sha}',
  buildURI(workingDirectory, sha) {
    return `atomx-github-solidjs://commit-detail?workdir=${encodeURIComponent(workingDirectory)}&sha=${encodeURIComponent(sha)}`;
  },
  OVERRIDES: {
    getTitle() {
      return '';
    }
  },
  View: CommitDetailItemView
};

module.exports = CommitDetailItem;
