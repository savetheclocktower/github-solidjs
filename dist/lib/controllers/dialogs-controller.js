'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var path = require('path');
var url = require('url');
var atom = require('atom');
var lib_views_dialogView = require('../views/dialog-view.js');
var tabGroup = require('../../tab-group.js');
var lib_views_tabbable = require('../views/tabbable.js');
var lib_views_createDialog = require('../views/create-dialog.js');
var lib_views_credentialDialog = require('../views/credential-dialog.js');
var lib_views_openCommitDialog = require('../views/open-commit-dialog.js');
var lib_views_openIssueishDialog = require('../views/open-issueish-dialog.js');
require('electron');
require('../../event-kit.js');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../atom/panel.js');
require('../../index7.js');
require('../containers/create-dialog-container.js');
require('../../index5.js');
require('./create-dialog-controller.js');
require('../hooks/use-config.js');
require('../views/create-dialog-view.js');
require('../views/directory-select.js');
require('../views/remote-configuration-view.js');
require('../views/repository-home-selection-view.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../moment.js');
require('../../index6.js');
require('../../check-suites-accumulator.js');
require('../models/build-status.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../models/repository.js');
require('../action-pipeline.js');
require('../models/repository-states/loading.js');
require('../models/repository-states/loading-guess.js');
require('../models/repository-states/absent.js');
require('../models/repository-states/absent-guess.js');
require('../models/repository-states/cloning.js');
require('../models/repository-states/destroyed.js');
require('../models/repository-states/empty.js');
require('../models/repository-states/initializing.js');
require('../models/repository-states/present.js');
require('../models/discard-history.js');
require('../models/discard-history-stores.js');
require('../models/workspace-change-observer.js');
require('../models/event-logger.js');
require('../models/repository-states/too-large.js');
require('../mutations/add-pr-review.js');
require('./emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('./pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../views/actionable-review-view.js');
require('../views/checkout-button.js');
require('../views/time-ago.js');
require('../hooks/use-github-login.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('../containers/comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('../views/issue-detail-view.js');
require('./issue-timeline-controller.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/timeline-items/crossed-referenced-event-view.js');
require('../views/timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('../views/issueish-badge.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../views/pr-status-context-view.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/reviews-footer-view.js');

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

var _tmpl$$1 = /*#__PURE__*/web.template(`<label class=dialog>Clone from`),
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
        var _el$ = _tmpl$$1();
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

var _tmpl$ = /*#__PURE__*/web.template(`<label class=github-DialogLabel>Initialize git repository in directory`);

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
      var _el$ = _tmpl$();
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
    this.accept = lib_gitPromptServer.EMPTY_FUNCTION;
    this.cancel = lib_gitPromptServer.EMPTY_FUNCTION;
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
  }] = solid.splitProps(props, ['request']);
  let accept = solid.createMemo(() => {
    if (props.request.isProgressing) {
      return async (...args) => {
        setPendingRequest(props.request);
        try {
          let result = await props.request.accept(...args);
          setPendingRequest(null);
          return result;
        } catch (error) {
          if (!lib_gitPromptServer.GitError.is(error)) throw error;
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
          if (!lib_gitPromptServer.GitError.is(error)) throw error;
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
    accept: lib_gitPromptServer.EMPTY_FUNCTION,
    cancel: lib_gitPromptServer.EMPTY_FUNCTION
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
