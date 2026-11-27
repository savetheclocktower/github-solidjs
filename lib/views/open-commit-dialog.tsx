import { TextBuffer, Workspace } from 'atom';
import { mergeProps, onMount } from 'solid-js';


import Repository from '../models/repository';

import { GitError } from '../git-shell-out-strategy';
import { useModelValue } from '../hooks/use-model-value';
import CommitDetailItem from '../items/commit-detail-item';
import TabGroup from '../tab-group';

// import { GitError } from '../git-shell-out-strategy';
import DialogView from './dialog-view';
import { TabbableTextEditor } from './tabbable';

/** Opens the commit `ref` names in a detail item, if there is one. */
export async function openCommitDetailItem(
  ref: string,
  repository: Repository,
  workspace: Workspace
) {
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

  const accept = () => {
    if (!acceptEnabled()) return;
    let text = buffer.getText();
    if (text.length === 0) return Promise.resolve();
    return props.request.accept(text);
  };
  const buffer = new TextBuffer();

  const acceptEnabled = useModelValue(
    () => buffer,
    (buffer) => !buffer.isEmpty(),
    (buffer, cb) => buffer.onDidChange(cb)
  );

  const tabGroup = new TabGroup();

  onMount(() => tabGroup.autofocus());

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
