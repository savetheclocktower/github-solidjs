'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_paneItem = require('../atom/pane-item.js');
var lib_containers_commitDetailContainer = require('../containers/commit-detail-container.js');
require('../../web-A_fTijwr.js');
require('../../event-kit-C8-2dERA.js');
require('atom');
require('../atom/uri-pattern.js');
require('url');
require('./stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('../views/loading-view.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../moment-CqgAsJ81.js');
require('../atom/commands.js');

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
