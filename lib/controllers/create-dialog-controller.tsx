import { CommandRegistry, Config, TextBuffer, Workspace } from 'atom';
import { CompositeDisposable } from 'event-kit';
import path from 'path';
import { GitError } from '../git-shell-out-strategy';
import { createEffect, createSignal, on } from 'solid-js';
import { useConfig } from '../hooks/use-config';

// import CreateDialogView from '../views/create-dialog-view';

type ConfigOnDidChangeHandler<T> = (values: { oldValue?: T, newValue: T }) => unknown;

type Visibility = 'PUBLIC' | 'PRIVATE';

interface BareCreateDialogControllerProps {
  user: { id: string };

  // Model
  request: {
    getParams(): Record<string, string>;
    accept(): unknown;
  };
  error?: GitError;
  isLoading: boolean;
  inProgress: boolean;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  workspace: Workspace;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
};

export function BareCreateDialogController (
  props: BareCreateDialogControllerProps
) {
  const [params, setParams] = createSignal<Record<string, string | undefined>>({});
  const projectHome = useConfig<string>(props.config, 'core.projectHome');

  const repoName = new TextBuffer({
    text: params().localDir ? path.basename(params().localDir!) : ''
  });

  const localPath = new TextBuffer({
    text: params().localDir ?? projectHome()
  });

  const sourceRemoteName = new TextBuffer({
    text: props.config.get('github.sourceRemoteName')
  });

  const acceptIsEnabled = () => {
    return !repoName.isEmpty() &&
      !localPath.isEmpty() &&
      !sourceRemoteName.isEmpty() &&
      props.user !== null;
  };

  const [acceptEnabled, setAcceptEnabled] = createSignal<boolean>(acceptIsEnabled());
  const [selectedVisibility, setSelectedVisibility] = createSignal<Visibility>('PUBLIC');
  const [selectedProtocol, setSelectedProtocol] = createSignal<string>(
    props.config.get('github.remoteFetchProtocol')
  );
  const [selectedOwnerID, setSelectedOwnerID] = createSignal<string | undefined>(props.user?.id ?? '');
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
        localPath.setText(
          path.join(projectHome(), repoName.getText())
        );
      } else {
        let dirName = path.dirname(localPath.getText());
        localPath.setText(
          path.join(dirName, repoName.getText())
        );
      }
      modified.localPath = false;
    }
    recheckAcceptEnablement();
  };

  const didChangeLocalPath = () => {
    modified.localPath = true;
    if (!modified.repoName) {
      repoName.setText(
        path.basename(localPath.getText())
      );
      modified.repoName = false;
    }
    recheckAcceptEnablement();
  };

  const didChangeVisibility = (visibility) => {
    setSelectedVisibility(visibility);
  };

  const didChangeSourceRemoteName = () => {
    writeSourceRemoteNameSetting();
    recheckAcceptEnablement();
  };

  const writeSourceRemoteNameSetting = () => {
    if (props.config.get('github.sourceRemoteName') !== sourceRemoteName.getText()) {
      props.config.set('github.sourceRemoteName', sourceRemoteName.getText());
    }
  };

  const recheckAcceptEnablement = () => {
    let nextEnablement = acceptIsEnabled();
    if (nextEnablement !== acceptEnabled()) {
      setAcceptEnabled(nextEnablement);
    }
  };

  const readSourceRemoteNameSetting: ConfigOnDidChangeHandler<string> = ({ newValue }) => {
    if (newValue !== sourceRemoteName.getText()) {
      sourceRemoteName.setText(newValue);
    }
  };

  const readRemoteFetchProtocolSetting: ConfigOnDidChangeHandler<string> = ({ newValue }) => {
    if (newValue !== selectedProtocol()) {
      setSelectedProtocol(newValue);
    }
  };

  let subs = new CompositeDisposable(
    repoName.onDidChange(didChangeRepoName),
    localPath.onDidChange(didChangeLocalPath),
    sourceRemoteName.onDidChange(didChangeSourceRemoteName),
    props.config.onDidChange('github.sourceRemoteName', readSourceRemoteNameSetting),
    props.config.onDidChange('github.remoteFetchProtocol', readRemoteFetchProtocolSetting)
  );

  return (
    <CreateDialogView
      selectedOwnerID={selectedOwnerID()}
      repoName={repoName}
      selectedVisibility={selectedVisibility()}
      localPath={localPath}
      sourceRemoteName={sourceRemoteName}
      selectedProtocol={selectedProtocol()}
    />
  );

}
