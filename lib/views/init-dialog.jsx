import { TextBuffer } from 'atom';
import { createEffect, createSignal, onCleanup } from 'solid-js';

import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import { TabbableTextEditor } from './tabbable';

// Model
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
// commands: PropTypes.object.isRequired
export default function InitDialog(props) {
  const tabGroup = new TabGroup();

  const destinationPathBuffer = new TextBuffer({
    text: props.request.getParams().dirPath
  });

  let [destinationValue, setDestinationValue] = createSignal(
    destinationPathBuffer.getText()
  );

  createEffect(() => {
    let sub = destinationPathBuffer.onDidChange(() => {
      setDestinationValue(destinationPathBuffer.getText());
    });
    onCleanup(() => sub.dispose());
  });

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
      acceptclass="icon icon-repo-create"
      acceptText="Init"
      accept={accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress}
      error={props.error}
      workspace={props.workspace}
      commands={props.commands}
    >
      <label class="github-DialogLabel">
        Initialize git repository in directory
        <TabbableTextEditor
          tabGroup={tabGroup}
          commands={props.commands}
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
