import { createMemo, createSignal, ValidComponent } from 'solid-js';
import { Dynamic } from 'solid-js/web';

import { useAtom } from '../atom-environment';

import GithubLoginModel from '../models/github-login-model';

import { CredentialAnswer, CredentialQuery } from '../git-prompt-server';
import { GitError } from '../git-shell-out-strategy';
import { EMPTY_FUNCTION } from '../helpers';
import type { ObjectFormat } from '../object-format';
import { PartialBy } from '../utils/types';
import CloneDialog from '../views/clone-dialog';
import CreateDialog from '../views/create-dialog';
import CredentialDialog from '../views/credential-dialog';
import InitDialog from '../views/init-dialog';
import OpenCommitDialog from '../views/open-commit-dialog';
import OpenIssueishDialog from '../views/open-issueish-dialog';

type DialogRequestIdentifier =
  | 'null'
  | 'init'
  | 'clone'
  | 'credential'
  | 'issueish'
  | 'commit'
  | 'create'
  | 'publish';

const DIALOG_COMPONENTS: Record<DialogRequestIdentifier, ValidComponent> = {
  null: NullDialog,
  init: InitDialog,
  clone: CloneDialog,
  credential: CredentialDialog,
  issueish: OpenIssueishDialog,
  commit: OpenCommitDialog,
  create: CreateDialog,
  publish: CreateDialog
};

export interface AbstractDialogRequest {
  identifier: DialogRequestIdentifier;
  isProgressing: boolean;
  params: Record<string, unknown>;
  accept(...args: unknown[]): void | Promise<void>;
  cancel(): void;
  signal: AbortSignal;
}

export class DialogRequest<
  TParams extends unknown[] = [string]
> implements AbstractDialogRequest {
  identifier: DialogRequestIdentifier;
  params: Record<string, unknown>;
  #abort = new AbortController();

  static copy(other: AbstractDialogRequest) {
    const result = new DialogRequest(other.identifier, other.params);
    result.isProgressing = other.isProgressing;
    result.onAccept(other.accept);
    result.onCancel(other.cancel);
    return result;
  }

  isProgressing = false;
  accept: (...args: TParams) => void | Promise<void> = EMPTY_FUNCTION;
  cancel: () => void | Promise<void> = EMPTY_FUNCTION;

  constructor(
    identifier: DialogRequestIdentifier,
    params: Record<string, unknown> = {}
  ) {
    this.identifier = identifier;
    this.params = params;
  }

  get signal() {
    return this.#abort.signal;
  }

  onAccept(callback: (...args: TParams) => void | Promise<void>) {
    this.accept = callback;
  }

  onCancel(callback: () => void) {
    this.cancel = () => {
      this.#abort.abort();
      callback();
    };
  }

  onProgressingAccept(callback: (...args: TParams) => void | Promise<void>) {
    this.isProgressing = true;
    this.onAccept(callback);
  }

  getParams() {
    return this.params;
  }
}

function wrapDialogRequest(
  original: AbstractDialogRequest,
  { accept }: { accept: () => void }
) {
  const dup = DialogRequest.copy(original);
  dup.onAccept(accept);
  return dup;
}

interface DialogsControllerProps {
  // Model
  loginModel: GithubLoginModel;
  request: AbstractDialogRequest;
}

export default function DialogsController(props: DialogsControllerProps) {
  const { commands, config, workspace, getCurrentWindow } = useAtom();
  const currentWindow = getCurrentWindow();
  const [pendingRequest, setPendingRequest] =
    createSignal<AbstractDialogRequest | null>(null);
  const [requestErrorTuple, setRequestErrorTuple] = createSignal<
    [AbstractDialogRequest, GitError] | [null, null]
  >([null, null]);

  const accept = createMemo(() => {
    const request = props.request;
    if (request.isProgressing) {
      return async (...args: unknown[]) => {
        setPendingRequest(request);
        setRequestErrorTuple([null, null]);
        try {
          const result = await request.accept(...args);
          return result;
        } catch (error) {
          if (request.signal.aborted) return undefined;
          setRequestErrorTuple([request, error as GitError]);
          return undefined;
        } finally {
          setPendingRequest(null);
        }
      };
    } else {
      return (...args: unknown[]) => {
        setRequestErrorTuple([null, null]);
        try {
          return request.accept(...args);
        } catch (error) {
          if (request.signal.aborted) return undefined;
          setRequestErrorTuple([request, error as GitError]);
          return undefined;
        }
      };
    }
  });

  const wrapped = createMemo(() => {
    return wrapDialogRequest(props.request, {
      accept: (...args) => accept()(...args)
    });
  });

  const commonProps = () => {
    return {
      loginModel: props.loginModel,
      request: wrapped(),
      inProgress: pendingRequest() === props.request,
      error:
        requestErrorTuple()[0] === props.request ? requestErrorTuple()[1] : null
    };
  };

  return (
    <Dynamic
      component={DIALOG_COMPONENTS[props.request.identifier]}
      {...commonProps()}
    />
  );
}

function NullDialog() {
  return null;
}

export type CreateDialogParams = {
  ownerID: string;
  name: string;
  visibility: string;
  localPath: string;
  protocol: string;
  sourceRemoteName: string;
};

export type PublishDialogParams = {
  ownerID: string;
  name: string;
  visibility: string;
  protocol: string;
  sourceRemoteName: string;
};

export const DialogRequests = {
  null: {
    identifier: 'null',
    isProgressing: false,
    params: {},
    accept: EMPTY_FUNCTION,
    cancel: EMPTY_FUNCTION,
    // Never aborted; nothing is ever pending on the null request.
    signal: new AbortController().signal
  } satisfies AbstractDialogRequest,

  init({
    dirPath,
    defaultObjectFormat = 'sha1'
  }: {
    dirPath: string;
    /** The hash algorithm to preselect. */
    defaultObjectFormat?: ObjectFormat;
  }) {
    return new DialogRequest<[string, ObjectFormat]>('init', {
      dirPath,
      defaultObjectFormat
    });
  },

  clone(opts: Record<string, unknown>) {
    return new DialogRequest<[string, string]>('clone', {
      sourceURL: '',
      destPath: '',
      ...opts
    });
  },

  credential(
    opts: PartialBy<
      CredentialQuery,
      'includeUsername' | 'includeRemember' | 'prompt'
    >
  ) {
    return new DialogRequest<[CredentialAnswer]>('credential', {
      includeUsername: false,
      includeRemember: false,
      prompt: 'Please authenticate',
      ...opts
    });
  },

  issueish() {
    return new DialogRequest<[string]>('issueish');
  },

  commit() {
    return new DialogRequest('commit');
  },

  create() {
    return new DialogRequest<[CreateDialogParams]>('create');
  },

  publish({ localDir }: { localDir: string }) {
    return new DialogRequest<[PublishDialogParams]>('publish', { localDir });
  }
};
