import { RepositoryVisibility } from '@octokit/graphql-schema';
import { TextBuffer } from 'atom';
import { CompositeDisposable } from 'event-kit';
import path from 'path';
import { createEffect, createSignal, on, onCleanup, untrack } from 'solid-js';

import { useAtom } from '../atom-environment';

import { GitError } from '../git-shell-out-strategy';
import { useConfig } from '../hooks/use-config';
import { useModelValue } from '../hooks/use-model-value';
import { configKey } from '../package-config';
import CreateDialogView from '../views/create-dialog-view';
import type { RepositoryHomeSelectionUser } from '../views/repository-home-selection-view';

// import CreateDialogView from '../views/create-dialog-view';

export type AcceptProps = {
  ownerID: string;
  name: string;
  visibility: RepositoryVisibility;
  localPath: string;
  sourceRemoteName: string;
  protocol: 'https' | 'ssh';
};

export type CreateDialogControllerProps = {
  // Model
  request: {
    identifier: 'create' | 'publish';
    getParams(): Record<string, string>;
    cancel(): unknown;
    accept(props: AcceptProps): unknown;
  };
  isLoading: boolean;
  inProgress: boolean;
} & (
  | { user: null; error: GitError }
  | { user: RepositoryHomeSelectionUser; error?: GitError }
);

export default function CreateDialogController(
  props: CreateDialogControllerProps
) {
  const { config } = useAtom();
  // A dialog instance serves one request; its parameters don't change.
  const { localDir } = untrack(() => props.request.getParams());
  const projectHome = useConfig<string>('core.projectHome');
  const sourceRemoteName = useConfig<string>(configKey('sourceRemoteName'));
  const selectedProtocol = useConfig<'https' | 'ssh'>(
    configKey('remoteFetchProtocol')
  );
  const setSelectedProtocol = (newProtocol: 'https' | 'ssh') => {
    config.set(configKey('remoteFetchProtocol'), newProtocol);
  };

  const [selectedOwnerID, setSelectedOwnerID] = createSignal<string>(
    untrack(() => props.user?.id) ?? ''
  );

  const repoNameBuffer = new TextBuffer({
    text: localDir ? path.basename(localDir) : ''
  });
  const localPathBuffer = new TextBuffer({
    text: localDir || untrack(projectHome)
  });
  const sourceRemoteNameBuffer = new TextBuffer({
    text: sourceRemoteName()
  });

  const hasText = (buffer: TextBuffer) =>
    useModelValue(
      () => buffer,
      (b) => !b.isEmpty(),
      (b, onChange) => b.onDidChange(onChange)
    );

  const hasRepoName = hasText(repoNameBuffer);
  const hasLocalPath = hasText(localPathBuffer);
  const hasSourceRemoteName = hasText(sourceRemoteNameBuffer);

  const acceptEnabled = () =>
    hasRepoName() &&
    hasLocalPath() &&
    hasSourceRemoteName() &&
    props.user !== null;

  // Sync the contents of the source remote name buffer with the config
  // setting.
  createEffect(
    on(
      sourceRemoteName,
      (value) => {
        if (value !== sourceRemoteNameBuffer.getText())
          sourceRemoteNameBuffer.setText(value);
      },
      { defer: true }
    )
  );

  createEffect(
    on(
      () => props.user,
      () => recheckAcceptEnablement(),
      { defer: true }
    )
  );

  const [selectedVisibility, setSelectedVisibility] =
    createSignal<RepositoryVisibility>('PUBLIC');
  const modified = { repoName: false, localPath: false };

  const didChangeRepoName = () => {
    modified.repoName = true;
    if (!modified.localPath) {
      if (localPathBuffer.getText() === projectHome()) {
        localPathBuffer.setText(
          path.join(projectHome(), repoNameBuffer.getText())
        );
      } else {
        let dirName = path.dirname(localPathBuffer.getText());
        localPathBuffer.setText(path.join(dirName, repoNameBuffer.getText()));
      }
      modified.localPath = false;
    }
  };

  const didChangeOwnerID = (ownerID: string) => {
    setSelectedOwnerID(ownerID);
  };

  const didChangeLocalPath = () => {
    modified.localPath = true;
    if (!modified.repoName) {
      repoNameBuffer.setText(path.basename(localPathBuffer.getText()));
      modified.repoName = false;
    }
  };

  const didChangeVisibility = (visibility: RepositoryVisibility) => {
    setSelectedVisibility(visibility);
  };

  const writeSourceRemoteNameSetting = () => {
    if (sourceRemoteName() !== sourceRemoteNameBuffer.getText()) {
      config.set(
        configKey('sourceRemoteName'),
        sourceRemoteNameBuffer.getText()
      );
    }
  };

  const accept = () => {
    if (!acceptEnabled()) return;
    if (!props.user) return;
    let ownerID = selectedOwnerID() !== '' ? selectedOwnerID() : props.user.id;

    return props.request.accept({
      ownerID,
      name: repoNameBuffer.getText(),
      visibility: selectedVisibility(),
      localPath: localPathBuffer.getText(),
      protocol: selectedProtocol(),
      sourceRemoteName: sourceRemoteNameBuffer.getText()
    });
  };

  const subs = new CompositeDisposable(
    repoNameBuffer.onDidChange(didChangeRepoName),
    localPathBuffer.onDidChange(didChangeLocalPath),
    sourceRemoteNameBuffer.onDidChange(writeSourceRemoteNameSetting)
  );

  onCleanup(() => subs.dispose());

  return (
    <CreateDialogView
      selectedOwnerID={selectedOwnerID()}
      repoName={repoNameBuffer}
      selectedVisibility={selectedVisibility()}
      localPath={localPathBuffer}
      sourceRemoteNameBuffer={sourceRemoteNameBuffer}
      selectedProtocol={selectedProtocol()}
      didChangeOwnerID={didChangeOwnerID}
      didChangeVisibility={didChangeVisibility}
      didChangeProtocol={setSelectedProtocol}
      acceptEnabled={acceptEnabled()}
      accept={accept}
      {...props}
    />
  );
}
