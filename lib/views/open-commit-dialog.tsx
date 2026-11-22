import { TextBuffer } from 'atom';
import { createSignal, mergeProps, onCleanup, onMount } from 'solid-js';

import { useAtom } from '../atom-environment';

import Repository from '../models/repository';

import { GitError } from '../git-shell-out-strategy';
import CommitDetailItem from '../items/commit-detail-item';
import TabGroup from '../tab-group';

// import { GitError } from '../git-shell-out-strategy';
import DialogView from './dialog-view';
import { TabbableTextEditor } from './tabbable';

export async function useOpenCommitDetailItem(
  ref: string,
  repository: Repository
) {
  const { workspace } = useAtom();
  try {
    await repository.getCommit(ref);
  } catch (error) {
    if (GitError.is(error)) {
      error.userMessage = 'There is no commit associated with that reference.';
    }
    throw error;
  }

  const item = await workspace.open(
    CommitDetailItem.buildURI(repository.getWorkingDirectoryPath() ?? '', ref),
    { searchAllPanes: true }
  );
  return item;
}

interface OpenCommitDialogProps {
  // Model
  request: {
    getParams(): unknown;
    accept(text: string): unknown;
    cancel(): unknown;
  };
  inProgress?: boolean;
  error?: GitError;
}

export default function OpenCommitDialog(rawProps: OpenCommitDialogProps) {
  const props: OpenCommitDialogProps & { inProgress: boolean } = mergeProps(
    {
      inProgress: false
    },
    rawProps
  );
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
      acceptEnabled={acceptEnabled()}
      acceptClassName="icon icon-commit"
      acceptText="Open commit"
      accept={accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress}
      error={props.error}
    >
      <label class="github-DialogLabel github-CommitRef">
        Commit sha or ref:
        <TabbableTextEditor
          tabGroup={tabGroup}
          autofocus
          mini
          buffer={buffer}
        />
      </label>
    </DialogView>
  );
}
