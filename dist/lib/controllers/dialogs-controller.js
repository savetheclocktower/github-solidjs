'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var lib_utils_console = require('../../console.js');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_helpers = require('../../helpers.js');
var lib_views_cloneDialog = require('../views/clone-dialog.js');
var lib_views_createDialog = require('../views/create-dialog.js');
var lib_views_credentialDialog = require('../views/credential-dialog.js');
var lib_views_initDialog = require('../views/init-dialog.js');
var lib_views_openCommitDialog = require('../views/open-commit-dialog.js');
var lib_views_openIssueishDialog = require('../views/open-issueish-dialog.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../hooks/use-model-value.js');
require('../tab-group.js');
require('../views/dialog-view.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../views/tabbable.js');
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');
require('../containers/create-dialog-container.js');
require('../../index3.js');
require('../models/endpoint.js');
require('./create-dialog-controller.js');
require('../hooks/use-config.js');
require('../views/create-dialog-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/directory-select.js');
require('@electron/remote');
require('../views/remote-configuration-view.js');
require('../views/repository-home-selection-view.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../queries/keys.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../mutations/create-repository.js');
require('../object-format.js');
require('../items/commit-detail-item.js');
require('../items/issueish-detail-item.js');

var _DialogRequest_abort;
const DIALOG_COMPONENTS = {
  null: NullDialog,
  init: lib_views_initDialog,
  clone: lib_views_cloneDialog,
  credential: lib_views_credentialDialog,
  issueish: lib_views_openIssueishDialog.default,
  commit: lib_views_openCommitDialog.default,
  create: lib_views_createDialog.default,
  publish: lib_views_createDialog.default
};
class DialogRequest {
  static copy(other) {
    const result = new DialogRequest(other.identifier, other.params);
    result.isProgressing = other.isProgressing;
    result.onAccept(other.accept);
    result.onCancel(other.cancel);
    return result;
  }
  constructor(identifier, params = {}) {
    _DialogRequest_abort.set(this, new AbortController());
    this.isProgressing = false;
    this.accept = lib_helpers.EMPTY_FUNCTION;
    this.cancel = lib_helpers.EMPTY_FUNCTION;
    this.identifier = identifier;
    this.params = params;
  }
  get signal() {
    return lib_utils_console.__classPrivateFieldGet(this, _DialogRequest_abort, "f").signal;
  }
  onAccept(callback) {
    this.accept = callback;
  }
  onCancel(callback) {
    this.cancel = () => {
      lib_utils_console.__classPrivateFieldGet(this, _DialogRequest_abort, "f").abort();
      callback();
    };
  }
  onProgressingAccept(callback) {
    this.isProgressing = true;
    this.onAccept(callback);
  }
  getParams() {
    return this.params;
  }
}
_DialogRequest_abort = new WeakMap();
function wrapDialogRequest(original, {
  accept
}) {
  const dup = DialogRequest.copy(original);
  dup.onAccept(accept);
  return dup;
}
function DialogsController(props) {
  const {
    commands,
    config,
    workspace,
    getCurrentWindow
  } = lib_atomEnvironment.useAtom();
  getCurrentWindow();
  const [pendingRequest, setPendingRequest] = solid.createSignal(null);
  const [requestErrorTuple, setRequestErrorTuple] = solid.createSignal([null, null]);
  const accept = solid.createMemo(() => {
    const request = props.request;
    if (request.isProgressing) {
      return async (...args) => {
        setPendingRequest(request);
        setRequestErrorTuple([null, null]);
        try {
          const result = await request.accept(...args);
          return result;
        } catch (error) {
          if (request.signal.aborted) return undefined;
          setRequestErrorTuple([request, error]);
          return undefined;
        } finally {
          setPendingRequest(null);
        }
      };
    } else {
      return (...args) => {
        setRequestErrorTuple([null, null]);
        try {
          return request.accept(...args);
        } catch (error) {
          if (request.signal.aborted) return undefined;
          setRequestErrorTuple([request, error]);
          return undefined;
        }
      };
    }
  });
  const wrapped = solid.createMemo(() => {
    return wrapDialogRequest(props.request, {
      accept: (...args) => accept()(...args)
    });
  });
  const commonProps = () => {
    return {
      loginModel: props.loginModel,
      request: wrapped(),
      inProgress: pendingRequest() === props.request,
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
    accept: lib_helpers.EMPTY_FUNCTION,
    cancel: lib_helpers.EMPTY_FUNCTION,
    // Never aborted; nothing is ever pending on the null request.
    signal: new AbortController().signal
  },
  init({
    dirPath,
    defaultObjectFormat = 'sha1'
  }) {
    return new DialogRequest('init', {
      dirPath,
      defaultObjectFormat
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
