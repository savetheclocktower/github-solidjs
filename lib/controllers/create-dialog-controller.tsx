import { RepositoryVisibility } from '@octokit/graphql-schema';
import { CommandRegistry, Config, TextBuffer, Workspace } from 'atom';
import type { BaseWindow } from 'electron';
import { CompositeDisposable } from 'event-kit';
import path from 'path';
import { createEffect, createSignal, on, onCleanup } from 'solid-js';

import { GitError } from '../git-shell-out-strategy';
import { useConfig } from '../hooks/use-config';
import { configKey } from '../package-config';
import CreateDialogView from '../views/create-dialog-view';
import type { RepositoryHomeSelectionUser } from '../views/repository-home-selection-view';

// import CreateDialogView from '../views/create-dialog-view';

type ConfigOnDidChangeHandler<T> = (values: {
  oldValue?: T;
  newValue: T;
}) => unknown;

export type AcceptProps = {
  ownerID: string;
  name: string;
  visibility: RepositoryVisibility;
  localPath: string;
  sourceRemoteName: string;
  protocol: 'https' | 'ssh';
};

type CreateDialogControllerProps = {
  // Model
  request: {
    identifier: 'create' | 'publish';
    getParams(): Record<string, string>;
    cancel(): unknown;
    accept(props: AcceptProps): unknown;
  };
  isLoading: boolean;
  inProgress: boolean;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  workspace: Workspace;
  currentWindow: BaseWindow;
} & (
  | { user: null; error: GitError }
  | { user: RepositoryHomeSelectionUser; error?: GitError }
);

export default function CreateDialogController(
  props: CreateDialogControllerProps
) {
  const [params, setParams] = createSignal<Record<string, string | undefined>>(
    {}
  );
  const projectHome = useConfig<string>(props.config, 'core.projectHome');

  const repoName = new TextBuffer({
    text: params().localDir ? path.basename(params().localDir!) : ''
  });

  const localPath = new TextBuffer({
    text: params().localDir ?? projectHome()
  });

  const sourceRemoteName = new TextBuffer({
    text: props.config.get(configKey('sourceRemoteName'))
  });

  const acceptIsEnabled = () => {
    return (
      !repoName.isEmpty() &&
      !localPath.isEmpty() &&
      !sourceRemoteName.isEmpty() &&
      props.user !== null
    );
  };

  const [acceptEnabled, setAcceptEnabled] =
    createSignal<boolean>(acceptIsEnabled());
  const [selectedVisibility, setSelectedVisibility] =
    createSignal<RepositoryVisibility>('PUBLIC');
  const [selectedProtocol, setSelectedProtocol] = createSignal<'https' | 'ssh'>(
    props.config.get(configKey('remoteFetchProtocol'))
  );
  const [selectedOwnerID, setSelectedOwnerID] = createSignal<string>(
    props.user?.id ?? ''
  );
  createEffect(
    on(
      () => props.request,
      (req) => setParams(req.getParams())
    )
  );
  const modified = { repoName: false, localPath: false };

  const didChangeRepoName = () => {
    modified.repoName = true;
    if (!modified.localPath) {
      if (localPath.getText() === projectHome()) {
        localPath.setText(path.join(projectHome(), repoName.getText()));
      } else {
        let dirName = path.dirname(localPath.getText());
        localPath.setText(path.join(dirName, repoName.getText()));
      }
      modified.localPath = false;
    }
    recheckAcceptEnablement();
  };

  const didChangeOwnerID = (ownerID: string) => {
    setSelectedOwnerID(ownerID);
  };

  const didChangeLocalPath = () => {
    modified.localPath = true;
    if (!modified.repoName) {
      repoName.setText(path.basename(localPath.getText()));
      modified.repoName = false;
    }
    recheckAcceptEnablement();
  };

  const didChangeVisibility = (visibility: RepositoryVisibility) => {
    setSelectedVisibility(visibility);
  };

  const didChangeSourceRemoteName = () => {
    writeSourceRemoteNameSetting();
    recheckAcceptEnablement();
  };

  const didChangeProtocol = (protocol: 'https' | 'ssh') => {
    setSelectedProtocol(protocol);
    writeRemoteFetchProtocolSetting(protocol);
  };

  const readSourceRemoteNameSetting: ConfigOnDidChangeHandler<string> = ({
    newValue
  }) => {
    if (newValue !== sourceRemoteName.getText()) {
      sourceRemoteName.setText(newValue);
    }
  };

  const writeSourceRemoteNameSetting = () => {
    if (
      props.config.get(configKey('sourceRemoteName')) !==
      sourceRemoteName.getText()
    ) {
      props.config.set(
        configKey('sourceRemoteName'),
        sourceRemoteName.getText()
      );
    }
  };

  const readRemoteFetchProtocolSetting: ConfigOnDidChangeHandler<
    'https' | 'ssh'
  > = ({ newValue }) => {
    if (newValue !== selectedProtocol()) {
      setSelectedProtocol(newValue);
    }
  };

  const writeRemoteFetchProtocolSetting = (protocol: 'https' | 'ssh') => {
    if (props.config.get(configKey('remoteFetchProtocol')) !== protocol) {
      props.config.set(configKey('remoteFetchProtocol'), protocol);
    }
  };

  const recheckAcceptEnablement = () => {
    let nextEnablement = acceptIsEnabled();
    if (nextEnablement !== acceptEnabled()) {
      setAcceptEnabled(nextEnablement);
    }
  };

  const accept = () => {
    if (!acceptIsEnabled()) return;
    if (!props.user) return;
    let ownerID = selectedOwnerID() !== '' ? selectedOwnerID() : props.user.id;

    return props.request.accept({
      ownerID,
      name: repoName.getText(),
      visibility: selectedVisibility(),
      localPath: localPath.getText(),
      protocol: selectedProtocol(),
      sourceRemoteName: sourceRemoteName.getText()
    });
  };

  let subs = new CompositeDisposable(
    repoName.onDidChange(didChangeRepoName),
    localPath.onDidChange(didChangeLocalPath),
    sourceRemoteName.onDidChange(didChangeSourceRemoteName),
    props.config.onDidChange(
      configKey('sourceRemoteName'),
      readSourceRemoteNameSetting
    ),
    props.config.onDidChange(
      configKey('remoteFetchProtocol'),
      readRemoteFetchProtocolSetting
    )
  );

  onCleanup(() => subs?.dispose());

  return (
    <CreateDialogView
      selectedOwnerID={selectedOwnerID()}
      repoName={repoName}
      selectedVisibility={selectedVisibility()}
      localPath={localPath}
      sourceRemoteName={sourceRemoteName}
      selectedProtocol={selectedProtocol()}
      didChangeOwnerID={didChangeOwnerID}
      didChangeVisibility={didChangeVisibility}
      didChangeProtocol={didChangeProtocol}
      acceptEnabled={acceptEnabled()}
      accept={accept}
      {...props}
    />
  );
}
