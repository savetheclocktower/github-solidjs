'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var atom = require('atom');
var tabGroup = require('../../tab-group-CL6j4xG9.js');
var lib_views_tabbable = require('../views/tabbable.js');
var lib_views_dialogView = require('../views/dialog-view.js');
var path = require('path');
var url = require('url');
var lib_views_credentialDialog = require('../views/credential-dialog.js');
var lib_views_openIssueishDialog = require('../views/open-issueish-dialog.js');
var lib_views_openCommitDialog = require('../views/open-commit-dialog.js');
var lib_views_createDialog = require('../views/create-dialog.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../atom/commands.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../event-kit-C8-2dERA.js');
require('../atom/uri-pattern.js');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');
require('../atom/panel.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../views/git-timings-view.js');
require('../worker-manager.js');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../containers/create-dialog-container.js');
require('../mutations/create-repository.js');

function _interopNamespaceDefault(e) {
  var n = Object.create(null);
  if (e) {
    Object.keys(e).forEach(function (k) {
      if (k !== 'default') {
        var d = Object.getOwnPropertyDescriptor(e, k);
        Object.defineProperty(n, k, d.get ? d : {
          enumerable: true,
          get: function () { return e[k]; }
        });
      }
    });
  }
  n.default = e;
  return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);
var url__namespace = /*#__PURE__*/_interopNamespaceDefault(url);

var _tmpl$$1 = /*#__PURE__*/web.template(`<label class=github-DialogLabel>Initialize git repository in directory`);

// Model
// request: PropTypes.shape({
//   getParams: PropTypes.func.isRequired,
//   accept: PropTypes.func.isRequired,
//   cancel: PropTypes.func.isRequired,
// }).isRequired,
// inProgress: PropTypes.bool,
// error: PropTypes.instanceOf(Error),
//
// // Atom environment
// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired
function InitDialog(props) {
  const tabGroup$1 = new tabGroup.TabGroup();
  const destinationPathBuffer = new atom.TextBuffer({
    text: props.request.getParams().dirPath
  });
  let [destinationValue, setDestinationValue] = solid.createSignal(destinationPathBuffer.getText());
  solid.createEffect(() => {
    let sub = destinationPathBuffer.onDidChange(() => {
      setDestinationValue(destinationPathBuffer.getText());
    });
    solid.onCleanup(() => sub.dispose());
  });
  let accept = () => {
    if (destinationValue().length === 0) {
      return Promise.resolve();
    }
    return props.request.accept(destinationValue());
  };
  let acceptEnabled = () => destinationValue().trim().length > 0;
  return solid.createComponent(lib_views_dialogView, {
    progressMessage: "Initializing\u2026",
    get acceptEnabled() {
      return acceptEnabled();
    },
    acceptclass: "icon icon-repo-create",
    acceptText: "Init",
    accept: accept,
    get cancel() {
      return props.request.cancel;
    },
    tabGroup: tabGroup$1,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get children() {
      var _el$ = _tmpl$$1();
        _el$.firstChild;
      web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
        tabGroup: tabGroup$1,
        get commands() {
          return props.commands;
        },
        autofocus: true,
        mini: true,
        preselect: true,
        get readOnly() {
          return props.inProgress;
        },
        buffer: destinationPathBuffer
      }), null);
      return _el$;
    }
  });
}

var _tmpl$ = /*#__PURE__*/web.template(`<label class=dialog>Clone from`),
  _tmpl$2 = /*#__PURE__*/web.template(`<label class=github-DialogLabel>To directory`);

// MODEL
// request: {
//   getParams: function,
//   accept: function,
//   cancel: function
// },
// inProgress?: boolean
// error?: Error

// ATOM ENVIRONMENT
// workspace: Workspace,
// commands: object,
// config: Config

function CloneDialog(props) {
  let params = props.request.getParams();
  let sourceURL = new atom.TextBuffer({
    text: params.sourceURL
  });
  let destinationPath = new atom.TextBuffer({
    text: params.destPath ?? props.config.get('core.projectHome')
  });
  let destinationPathModified = false;
  const [acceptEnabled, setAcceptEnabled] = solid.createSignal(false);
  const didChangeSourceUrl = () => {
    if (!destinationPathModified) {
      const name = path__namespace.basename(url__namespace.parse(sourceURL.getText()).pathname, '.git') || '';
      if (name.length > 0) {
        const proposedPath = path__namespace.join(props.config.get('core.projectHome'), name);
        destinationPath.setText(proposedPath);
        destinationPathModified = false;
      }
    }
    setAcceptEnablement();
  };
  const didChangeDestinationPath = () => {
    destinationPathModified = true;
    setAcceptEnablement();
  };
  new atom.CompositeDisposable(sourceURL.onDidChange(didChangeSourceUrl), destinationPath.onDidChange(didChangeDestinationPath));

  // TODO TabGroup?
  let tabGroup$1 = new tabGroup.TabGroup();
  const accept = async () => {
    let newSourceURL = sourceURL.getText();
    let newDestinationPath = destinationPath.getText();
    if (newSourceURL === '' || newDestinationPath === '') {
      return;
    }
    return await props.request.accept(sourceURL, destinationPath);
  };
  const setAcceptEnablement = () => {
    let enabled = !sourceURL.isEmpty() && !destinationPath.isEmpty();
    setAcceptEnabled(enabled);
  };
  solid.onMount(() => tabGroup$1.autofocus());
  return solid.createComponent(lib_views_dialogView, {
    progressMessage: "cloning...",
    get acceptEnabled() {
      return acceptEnabled();
    },
    acceptClassNames: "icon icon-repo-clone",
    acceptText: "Clone",
    accept: accept,
    get cancel() {
      return props.request.cancel;
    },
    tabGroup: tabGroup$1,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get children() {
      return [(() => {
        var _el$ = _tmpl$();
          _el$.firstChild;
        web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
          autofocus: true,
          mini: true,
          tabGroup: tabGroup$1,
          get commands() {
            return props.commands;
          },
          "class": "github-Clone-sourceURL",
          get readOnly() {
            return props.inProgress;
          },
          buffer: sourceURL
        }), null);
        return _el$;
      })(), (() => {
        var _el$3 = _tmpl$2();
          _el$3.firstChild;
        web.insert(_el$3, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
          tabGroup: tabGroup$1,
          get commands() {
            return props.commands;
          },
          "class": "github-Clone-destinationPath",
          mini: true,
          get readOnly() {
            return props.inProgress;
          },
          buffer: destinationPath
        }), null);
        return _el$3;
      })()];
    }
  });
}

const DIALOG_COMPONENTS = {
  null: NullDialog,
  init: InitDialog,
  clone: CloneDialog,
  credential: lib_views_credentialDialog,
  issueish: lib_views_openIssueishDialog.default,
  commit: lib_views_openCommitDialog.default,
  create: lib_views_createDialog.default,
  publish: lib_views_createDialog.default
};
class DialogRequest {
  static copy(other) {
    let result = new DialogRequest(other.identifier, other.params);
    result.isProgressing = other.isProgressing;
    result.onAccept(other.accept);
    result.onCancel(other.cancel);
    return result;
  }
  constructor(identifier, params = {}) {
    this.isProgressing = false;
    this.accept = lib_atom_atomTextEditor.EMPTY_FUNCTION;
    this.cancel = lib_atom_atomTextEditor.EMPTY_FUNCTION;
    this.identifier = identifier;
    this.params = params;
  }
  onAccept(callback) {
    this.accept = callback;
  }
  onCancel(callback) {
    this.cancel = callback;
  }
  onProgressingAccept(callback) {
    this.isProgressing = true;
    this.onAccept(callback);
  }
  getParams() {
    return this.params;
  }
}
function wrapDialogRequest(original, {
  accept
}) {
  const dup = DialogRequest.copy(original);
  dup.onAccept(accept);
  return dup;
}
function DialogsController(props) {
  const [pendingRequest, setPendingRequest] = solid.createSignal(null);
  const [requestErrorTuple, setRequestErrorTuple] = solid.createSignal([null, null]);
  const [{
    request
  }] = solid.splitProps(props, ["request"]);
  let accept = solid.createMemo(() => {
    if (props.request.isProgressing) {
      return async (...args) => {
        setPendingRequest(props.request);
        try {
          let result = await props.request.accept(...args);
          setPendingRequest(null);
          return result;
        } catch (error) {
          if (!lib_compositeGitStrategy.GitError.is(error)) throw error;
          setRequestErrorTuple([request, error]);
          setPendingRequest(null);
          return undefined;
        }
      };
    } else {
      return (...args) => {
        setRequestErrorTuple([null, null]);
        try {
          return request.accept(...args);
        } catch (error) {
          if (!lib_compositeGitStrategy.GitError.is(error)) throw error;
          setRequestErrorTuple([request, error]);
          return undefined;
        }
      };
    }
  });
  let wrapped = solid.createMemo(() => {
    return wrapDialogRequest(request, {
      accept
    });
  });
  let commonProps = () => {
    return {
      loginModel: props.loginModel,
      request: wrapped,
      inProgress: pendingRequest() === props.request,
      currentWindow: props.currentWindow,
      commands: props.commands,
      config: props.config,
      error: requestErrorTuple()[0] === props.request ? requestErrorTuple()[1] : null
    };
  };
  return solid.createComponent(web.Dynamic, solid.mergeProps({
    get component() {
      return DIALOG_COMPONENTS[props.request.identifier];
    }
  }, commonProps));
}
function NullDialog() {
  return null;
}
const DialogRequests = {
  null: {
    identifier: 'null',
    isProgressing: false,
    params: {},
    accept: lib_atom_atomTextEditor.EMPTY_FUNCTION,
    cancel: lib_atom_atomTextEditor.EMPTY_FUNCTION
  },
  init({
    dirPath
  }) {
    return new DialogRequest('init', {
      dirPath
    });
  },
  clone(opts) {
    return new DialogRequest('clone', {
      sourceURL: '',
      destPath: '',
      ...opts
    });
  },
  credential(opts) {
    return new DialogRequest('credential', {
      includeUsername: false,
      includeRemember: false,
      prompt: 'Please authenticate',
      ...opts
    });
  },
  issueish() {
    return new DialogRequest('issueish');
  },
  commit() {
    return new DialogRequest('commit');
  },
  create() {
    return new DialogRequest('create');
  },
  publish({
    localDir
  }) {
    return new DialogRequest('publish', {
      localDir
    });
  }
};

exports.DialogRequest = DialogRequest;
exports.DialogRequests = DialogRequests;
exports.default = DialogsController;
