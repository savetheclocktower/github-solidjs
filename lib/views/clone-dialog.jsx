import { CompositeDisposable, TextBuffer } from 'atom';
import * as path from 'path';
import { createSignal, onMount } from 'solid-js';
import * as url from 'url';

import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import { TabbableTextEditor } from './tabbable';

// MODEL
// request: {
//   getParams: function,
//   accept: function,
//   cancel: function
// },
// inProgress?: boolean
// error?: Error

// ATOM ENVIRONMENT
// workspace: Workspace,
// commands: object,
// config: Config

export default function CloneDialog(props) {
  let params = props.request.getParams();
  let sourceURL = new TextBuffer({ text: params.sourceURL });
  let destinationPath = new TextBuffer({
    text: params.destPath ?? props.config.get('core.projectHome')
  });
  let destinationPathModified = false;

  const [acceptEnabled, setAcceptEnabled] = createSignal(false);

  const didChangeSourceUrl = () => {
    if (!destinationPathModified) {
      const name =
        path.basename(url.parse(sourceURL.getText()).pathname, '.git') || '';
      if (name.length > 0) {
        const proposedPath = path.join(
          props.config.get('core.projectHome'),
          name
        );
        destinationPath.setText(proposedPath);
        destinationPathModified = false;
      }
    }
    setAcceptEnablement();
  };

  const didChangeDestinationPath = () => {
    destinationPathModified = true;
    setAcceptEnablement();
  };

  const subs = new CompositeDisposable(
    sourceURL.onDidChange(didChangeSourceUrl),
    destinationPath.onDidChange(didChangeDestinationPath)
  );

  // TODO TabGroup?
  let tabGroup = new TabGroup();

  const accept = async () => {
    let newSourceURL = sourceURL.getText();
    let newDestinationPath = destinationPath.getText();
    if (newSourceURL === '' || newDestinationPath === '') {
      return;
    }
    return await props.request.accept(sourceURL, destinationPath);
  };

  const setAcceptEnablement = () => {
    let enabled = !sourceURL.isEmpty() && !destinationPath.isEmpty();
    setAcceptEnabled(enabled);
  };

  onMount(() => tabGroup.autofocus());

  return (
    <DialogView
      progressMessage="cloning..."
      acceptEnabled={acceptEnabled()}
      acceptClassNames="icon icon-repo-clone"
      acceptText="Clone"
      accept={accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress}
      error={props.error}
      workspace={props.workspace}
      commands={props.commands}
    >
      <label class="dialog">
        Clone from
        <TabbableTextEditor
          autofocus
          mini
          tabGroup={tabGroup}
          commands={props.commands}
          class="github-Clone-sourceURL"
          readOnly={props.inProgress}
          buffer={sourceURL}
        />
      </label>

      <label class="github-DialogLabel">
        To directory
        <TabbableTextEditor
          tabGroup={tabGroup}
          commands={props.commands}
          class="github-Clone-destinationPath"
          mini
          readOnly={props.inProgress}
          buffer={destinationPath}
        />
      </label>
    </DialogView>
  );
}
