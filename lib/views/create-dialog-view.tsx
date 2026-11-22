import { RepositoryVisibility } from '@octokit/graphql-schema';
import { CommandRegistry, Config, TextBuffer, Workspace } from 'atom';
import type { BaseWindow } from 'electron';
import { Show } from 'solid-js';

import Octicon from '../atom/octicon';

import { GitError } from '../git-shell-out-strategy';
import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import DirectorySelect from './directory-select';
import RemoteConfigurationView from './remote-configuration-view';
import RepositoryHomeSelectionView, {
  RepositoryHomeSelectionUser
} from './repository-home-selection-view';
import { TabbableInput } from './tabbable';

const DIALOG_TEXT = {
  create: {
    heading: 'Create GitHub repository',
    hostPath: 'Destination path:',
    progressMessage: 'Creating repository...',
    acceptText: 'Create'
  },
  publish: {
    heading: 'Publish GitHub repository',
    hostPath: 'Local path:',
    progressMessage: 'Publishing repository...',
    acceptText: 'Publish'
  }
};

type CreateDialogViewProps = {
  // Model
  request: {
    identifier: 'create' | 'publish';
    getParams(): Record<string, string>;
    cancel(): unknown;
  };
  isLoading: boolean;
  inProgress: boolean;
  selectedOwnerID: string;
  selectedVisibility: RepositoryVisibility;
  repoName: TextBuffer;
  localPath: TextBuffer;
  sourceRemoteName: TextBuffer;
  selectedProtocol: 'https' | 'ssh';
  acceptEnabled: boolean;

  // Change callbacks
  didChangeOwnerID(ownerID: string): unknown;
  didChangeVisibility(newValue: string): unknown;
  didChangeProtocol(newProtocol: 'https' | 'ssh'): unknown;
  accept(): unknown;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  workspace: Workspace;
  currentWindow: BaseWindow;
} & (
  | { user: null; error: GitError }
  | { user: RepositoryHomeSelectionUser; error?: GitError }
);

export default function CreateDialogView(props: CreateDialogViewProps) {
  let text = () => DIALOG_TEXT[props.request.identifier];

  const tabGroup = new TabGroup();

  const didChangeVisibility = (event: Event) => {
    if (!event.target || !(event.target instanceof HTMLInputElement)) return;
    props.didChangeVisibility(event.target?.value ?? '');
  };

  return (
    <DialogView
      progressMessage={text().progressMessage}
      acceptEnabled={props.acceptEnabled}
      acceptText={text().acceptText}
      accept={props.accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress}
      error={props.error}
      workspace={props.workspace}
      commands={props.commands}
    >
      <h1 class="github-Create-header">
        <Octicon icon="globe" />
        {text().heading}
      </h1>
      <div class="github-Create-repo block">
        <Show when={!!props.user}>
          <RepositoryHomeSelectionView
            tabGroup={tabGroup}
            commands={props.commands}
            autofocusName
            user={props.user!}
            nameBuffer={props.repoName}
            selectedOwnerID={props.selectedOwnerID}
            didChangeOwnerID={props.didChangeOwnerID}
            isLoading={props.isLoading}
          />
        </Show>
      </div>
      <div class="github-Create-visibility block">
        <span class="github-Create-visibilityHeading">Visibility:</span>
        <label class="github-Create-visibilityOption input-label">
          <TabbableInput
            tabGroup={tabGroup}
            commands={props.commands}
            class="input-radio"
            type="radio"
            name="visibility"
            value="PUBLIC"
            checked={props.selectedVisibility === 'PUBLIC'}
            onChange={didChangeVisibility}
          />
          <Octicon icon="globe" />
          Public
        </label>
        <label class="github-Create-visibilityOption input-label">
          <TabbableInput
            tabGroup={tabGroup}
            commands={props.commands}
            class="input-radio"
            type="radio"
            name="visibility"
            value="PRIVATE"
            checked={props.selectedVisibility === 'PRIVATE'}
            onChange={didChangeVisibility}
          />
          <Octicon icon="mirror-private" />
          Private
        </label>
      </div>
      <div class="github-Create-localPath">
        <DirectorySelect
          tabGroup={tabGroup}
          commands={props.commands}
          currentWindow={props.currentWindow}
          buffer={props.localPath}
          disabled={props.request.identifier === 'publish'}
        />
      </div>
      <RemoteConfigurationView
        tabGroup={tabGroup}
        commands={props.commands}
        currentProtocol={props.selectedProtocol}
        didChangeProtocol={props.didChangeProtocol}
        sourceRemoteBuffer={props.sourceRemoteName}
      />
    </DialogView>
  );
}
