import { createSignal, onCleanup, onMount } from 'solid-js';
import { TextBuffer } from 'atom';

import CommitDetailItem from '../items/commit-detail-item';
// import { GitError } from '../git-shell-out-strategy';
import DialogView from './dialog-view';
import TabGroup from '../tab-group';
import { TabbableTextEditor } from './tabbable';


// // Model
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
// commands: PropTypes.object.isRequired,

export async function openCommitDetailItem(ref, { workspace, repository }) {
  try {
    await repository.getCommit(ref);
  } catch (error) {
    if (error.name === 'GitError' && error.code === 128) {
      error.userMessage = 'There is no commit associated with that reference.';
    }

    throw error;
  }

  const item = await workspace.open(
    CommitDetailItem.buildURI(repository.getWorkingDirectoryPath(), ref),
    {searchAllPanes: true},
  );
  // addEvent('open-commit-in-pane', { package: 'github', from: OpenCommitDialog.name });
  return item;
}

export default function OpenCommitDialog (props) {
  const [acceptEnabled, setAcceptEnabled] = createSignal(false);
  const didChange = () => {
    let enabled = !buffer.isEmpty();
    if (acceptEnabled() !== enabled) {
      setAcceptEnabled(enabled);
    }
  };
  const accept = () => {
    let text = buffer.getText();
    if (text.length === 0) return Promise.resolve();
    return props.request.accept(text);
  };
  const buffer = new TextBuffer();
  const sub = buffer.onDidChange(didChange);

  const tabGroup = new TabGroup();

  onMount(() => tabGroup.autofocus());

  onCleanup(() => sub?.dispose());

  return (
    <DialogView
      acceptEnabled={acceptEnabled}
      acceptClassName="icon icon-commit"
      acceptText="Open commit"
      accept={accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress}
      error={props.error}
      workspace={props.workspace}
      commands={props.commands}
    >
      <label class="github-DialogLabel github-CommitRef">
        Commit sha or ref:
        <TabbableTextEditor
          tabGroup={tabGroup}
          commands={props.commands}
          autofocus
          mini
          buffer={buffer}
        />
      </label>
    </DialogView>
  );
}
