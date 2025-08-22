import { CommandRegistry, Config, TextBuffer, Workspace } from "atom";
import { GitError } from "../git-shell-out-strategy";
import DialogView from "./dialog-view";
import TabGroup from "../tab-group";
import Octicon from "../atom/octicon";
import { TabbableInput } from "./tabbable";
import DirectorySelect from "./directory-select";

const DIALOG_TEXT = {
  create: {
    heading: 'Create GitHub repository',
    hostPath: 'Destination path:',
    progressMessage: 'Creating repository...',
    acceptText: 'Create',
  },
  publish: {
    heading: 'Publish GitHub repository',
    hostPath: 'Local path:',
    progressMessage: 'Publishing repository...',
    acceptText: 'Publish',
  },
};

interface CreateDialogViewProps {
  user: { id: string; };

  // Model
  request: {
    identifier: 'create' | 'publish';
    getParams(): Record<string, string>;
    cancel(): unknown;
  };
  error?: GitError;
  isLoading: boolean;
  inProgress: boolean;
  selectedOwnerID: string;
  selectedVisibility: 'PUBLIC' | 'PRIVATE';
  repoName: TextBuffer;
  localPath: TextBuffer;
  sourceRemoteName: TextBuffer;
  selectedProtocol: 'https' | 'ssh';
  acceptEnabled: boolean;

  // Change callbacks
  didChangeOwnerID(): unknown;
  didChangeVisibility(newValue: string): unknown;
  didChangeProtocol(): unknown;
  accept(): unknown;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  workspace: Workspace;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}

export default function CreateDialogView (props: CreateDialogViewProps) {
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
        <RepositoryHomeSelectionView
          tabGroup={tabGroup}
          commands={props.commands}
          autofocusName
          user={props.user}
          nameBuffer={props.repoName}
          selectedOwnerID={props.selectedOwnerID}
          didChangeOwnerID={props.didChangeOwnerID}
          isLoading={props.isLoading}
        />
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
