import { CommandRegistry, Config, Workspace } from 'atom';
import { createMemo, createSignal, splitProps, ValidComponent } from 'solid-js';
import { Dynamic } from 'solid-js/web';

import GithubLoginModel from '../models/github-login-model';

import { CredentialAnswer, CredentialQuery } from '../git-prompt-server';
import { GitError } from '../git-shell-out-strategy';
import { EMPTY_FUNCTION } from '../helpers';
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
}

export class DialogRequest<
  TParams extends unknown[] = [string]
> implements AbstractDialogRequest {
  identifier: DialogRequestIdentifier;
  params: Record<string, unknown>;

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

  onAccept(callback: (...args: TParams) => void | Promise<void>) {
    this.accept = callback;
  }

  onCancel(callback: () => void) {
    this.cancel = callback;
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

  // Atom environment
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
  commands: CommandRegistry;
  config: Config;
  workspace: Workspace;
}

export default function DialogsController(props: DialogsControllerProps) {
  const [pendingRequest, setPendingRequest] =
    createSignal<AbstractDialogRequest | null>(null);
  const [requestErrorTuple, setRequestErrorTuple] = createSignal<
    [AbstractDialogRequest, GitError] | [null, null]
  >([null, null]);

  const [{ request }] = splitProps(props, ['request']);

  const accept = createMemo(() => {
    if (props.request.isProgressing) {
      return async (...args: unknown[]) => {
        setPendingRequest(props.request);
        try {
          const result = await props.request.accept(...args);
          setPendingRequest(null);
          return result;
        } catch (error) {
          if (!GitError.is(error)) throw error;
          setRequestErrorTuple([request, error]);
          setPendingRequest(null);
          return undefined;
        }
      };
    } else {
      return (...args: unknown[]) => {
        setRequestErrorTuple([null, null]);
        try {
          return request.accept(...args);
        } catch (error) {
          if (!GitError.is(error)) throw error;
          setRequestErrorTuple([request, error]);
          return undefined;
        }
      };
    }
  });

  const wrapped = createMemo(() => {
    return wrapDialogRequest(request, { accept });
  });

  const commonProps = () => {
    return {
      loginModel: props.loginModel,
      request: wrapped,
      inProgress: pendingRequest() === props.request,
      currentWindow: props.currentWindow,
      commands: props.commands,
      config: props.config,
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
    cancel: EMPTY_FUNCTION
  } satisfies AbstractDialogRequest,

  init({ dirPath }: { dirPath: string }) {
    return new DialogRequest('init', { dirPath });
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
