import { TextBuffer } from 'atom';
import { GitError } from '../git-shell-out-strategy';

import { useModelValue } from '../hooks/use-model-value';
import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import { TabbableTextEditor } from './tabbable';

interface InitDialogProps {
  request: {
    getParams(): Record<string, string>;
    accept(value: unknown): unknown;
    cancel(): unknown;
  };
  inProgress?: boolean;
  error?: GitError;
}

export default function InitDialog(props: InitDialogProps) {
  const tabGroup = new TabGroup();

  const destinationPathBuffer = new TextBuffer({
    text: props.request.getParams().dirPath
  });

  const destinationValue = useModelValue(
    () => destinationPathBuffer,
    (buffer) => buffer.getText(),
    (buffer, cb) => buffer.onDidChange(cb)
  );

  let accept = () => {
    if (destinationValue().length === 0) {
      return Promise.resolve();
    }
    return props.request.accept(destinationValue());
  };

  let acceptEnabled = () => destinationValue().trim().length > 0;

  return (
    <DialogView
      progressMessage="Initializing…"
      acceptEnabled={acceptEnabled()}
      acceptClassName="icon icon-repo-create"
      acceptText="Init"
      accept={accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress ?? false}
      error={props.error}
    >
      <label class="github-DialogLabel">
        Initialize git repository in directory
        <TabbableTextEditor
          tabGroup={tabGroup}
          autofocus
          mini
          preselect
          readOnly={props.inProgress}
          buffer={destinationPathBuffer}
        />
      </label>
    </DialogView>
  );
}
