import { createMemo, createSignal, splitProps } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import InitDialog from '../views/init-dialog';
import CloneDialog from '../views/clone-dialog';
import CredentialDialog from '../views/credential-dialog';
import OpenIssueishDialog from '../views/open-issueish-dialog';
import OpenCommitDialog from '../views/open-commit-dialog';
import CreateDialog from '../views/create-dialog';

import { EMPTY_FUNCTION } from '../helpers';

const DIALOG_COMPONENTS = {
  null: NullDialog,
  init: InitDialog,
  clone: CloneDialog,
  credential: CredentialDialog,
  issueish: OpenIssueishDialog,
  commit: OpenCommitDialog,
  create: CreateDialog,
  publish: CreateDialog,
};

class DialogRequest {
  static copy (other) {
    let result = new DialogRequest(other.identifier, other.params);
    result.isProgressing = other.isProgressing;
    result.onAccept(other.accept);
    result.onCancel(other.cancel);
    return result;
  }

  isProgressing = false;
  accept = EMPTY_FUNCTION;
  cancel = EMPTY_FUNCTION;

  constructor(identifier, params = {}) {
    this.identifier = identifier;
    this.params = params;
  }

  onAccept (callback) {
    this.accept = callback;
  }

  onCancel (callback) {
    this.cancel = callback;
  }

  onProgressingAccept (callback) {
    this.isProgressing = true;
    this.onAccept(callback);
  }

  getParams () {
    return this.params;
  }
}

function wrapDialogRequest (original, { accept }) {
  const dup = DialogRequest.copy(original);
  dup.onAccept(accept);
  return dup;
}

// // Model
// loginModel: GithubLoginModelPropType.isRequired,
// request: PropTypes.shape({
//   identifier: PropTypes.string.isRequired,
//   isProgressing: PropTypes.bool.isRequired,
// }).isRequired,
//
// // Atom environment
// currentWindow: PropTypes.object.isRequired,
// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// config: PropTypes.object.isRequired,
export default function DialogsController (props) {
  const [pendingRequest, setPendingRequest] = createSignal(null);
  const [requestErrorTuple, setRequestErrorTuple] = createSignal([null, null]);

  const [{ request }] = splitProps(
    props,
    ["request"],
  );

  let accept = createMemo(() => {
    if (props.request.isProgressing) {
      return async (...args) => {
        setPendingRequest(props.request);
        try {
          let result = await props.request.accept(...args);
          setPendingRequest(null);
          return result;
        } catch (error) {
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
          setRequestErrorTuple([request, error]);
          return undefined;
        }
      }
    }
  });

  let wrapped = createMemo(() => {
    return wrapDialogRequest(request, { accept });
  });

  let commonProps = () => {
    return {
      loginModel: props.loginModel,
      request: wrapped,
      inProgress: pendingRequest() === props.request,
      currentWindow: props.currentWindow,
      commands: props.commands,
      config: props.config,
      error: requestErrorTuple()[0] === props.request ?
        requestErrorTuple()[1] : null
    };
  };

  return (
    <Dynamic
      component={DIALOG_COMPONENTS[props.request.identifier]}
      {...commonProps()}
    />
  )
}

function NullDialog () {
  return null;
}

export const DialogRequests = {
  null: {
    identifier: 'null',
    isProgressing: false,
    params: {},
    accept: EMPTY_FUNCTION,
    cancel: EMPTY_FUNCTION
  },

  init ({ dirPath }) {
    return new DialogRequest('init', { dirPath });
  },

  clone (opts) {
    return new DialogRequest('clone', {
      sourceURL: '',
      destPath: '',
      ...opts
    });
  },

  credential (opts) {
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

  publish({ localDir }) {
    return new DialogRequest('publish', { localDir });
  }
};
