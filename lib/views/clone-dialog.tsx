import { CompositeDisposable, TextBuffer } from 'atom';
import * as path from 'path';
import { createSignal, onCleanup, onMount, untrack } from 'solid-js';
import * as url from 'url';

import { useAtom } from '../atom-environment';

import { GitError } from '../git-shell-out-strategy';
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

interface CloneDialogProps {
  request: {
    getParams(): Record<string, string>;
    accept(source: TextBuffer, destination: TextBuffer): unknown;
    cancel(): unknown;
  };
  inProgress?: boolean;
  error?: GitError;
}

export default function CloneDialog(props: CloneDialogProps) {
  const { config } = useAtom();
  let params = untrack(() => props.request.getParams());
  let sourceURL = new TextBuffer({ text: params.sourceURL });
  let destinationPath = new TextBuffer({
    text: params.destPath ?? config.get('core.projectHome')
  });
  let destinationPathModified = false;

  const [acceptEnabled, setAcceptEnabled] = createSignal(false);

  const didChangeSourceUrl = () => {
    if (!destinationPathModified) {
      const name =
        path.basename(url.parse(sourceURL.getText()).pathname ?? '', '.git') ||
        '';
      if (name.length > 0) {
        const proposedPath = path.join(config.get('core.projectHome'), name);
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
  onCleanup(() => subs.dispose());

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
      acceptClassName="icon icon-repo-clone"
      acceptText="Clone"
      accept={accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress ?? false}
      error={props.error}
    >
      <label class="dialog">
        Clone from
        <TabbableTextEditor
          autofocus
          mini
          tabGroup={tabGroup}
          class="github-Clone-sourceURL"
          readOnly={props.inProgress}
          buffer={sourceURL}
        />
      </label>

      <label class="github-DialogLabel">
        To directory
        <TabbableTextEditor
          tabGroup={tabGroup}
          class="github-Clone-destinationPath"
          mini
          readOnly={props.inProgress}
          buffer={destinationPath}
        />
      </label>
    </DialogView>
  );
}
