import { TextBuffer } from 'atom';
import * as path from 'path';
import { createEffect, on, onMount, untrack } from 'solid-js';
import * as url from 'url';

import { useAtom } from '../atom-environment';

import { GitError } from '../git-shell-out-strategy';
import { useModelValue } from '../hooks/use-model-value';
import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import { TabbableTextEditor } from './tabbable';

interface CloneDialogProps {
  request: {
    getParams(): Record<string, string>;
    accept(sourceURL: string, destinationPath: string): unknown;
    cancel(): unknown;
  };
  inProgress?: boolean;
  error?: GitError;
}

export default function CloneDialog(props: CloneDialogProps) {
  const { config } = useAtom();
  let params = untrack(() => props.request.getParams());
  let sourceUrlBuffer = new TextBuffer({ text: params.sourceURL });
  let destinationPathBuffer = new TextBuffer({
    // `||`: an empty destination also means the project home.
    text: params.destPath || config.get('core.projectHome')
  });

  const sourceUrlText = useModelValue(
    () => sourceUrlBuffer,
    (b) => b.getText(),
    (b, onChange) => b.onDidChange(onChange)
  );

  const sourceUrlHasText = useModelValue(
    () => sourceUrlBuffer,
    (buffer) => !buffer.isEmpty(),
    (buffer, cb) => buffer.onDidChange(cb)
  );

  const destinationPathHasText = useModelValue(
    () => destinationPathBuffer,
    (buffer) => !buffer.isEmpty(),
    (buffer, cb) => buffer.onDidChange(cb)
  );

  const acceptEnabled = () => sourceUrlHasText() && destinationPathHasText();

  // What the dialog last filled in. While the destination still holds exactly
  // this, the user hasn't touched it, and we may replace it.
  let lastProposedPath: string | null = destinationPathBuffer.getText();

  createEffect(
    on(
      sourceUrlText,
      (sourceUrl) => {
        // Read the buffer directly: this should run when the URL changes, not
        // when the destination does.
        if (destinationPathBuffer.getText() !== lastProposedPath) return;
        const name = path.basename(url.parse(sourceUrl).pathname ?? '', '.git');
        if (!name) return;
        lastProposedPath = path.join(config.get('core.projectHome'), name);
        destinationPathBuffer.setText(lastProposedPath);
      },
      { defer: true }
    )
  );

  let tabGroup = new TabGroup();

  const accept = async () => {
    let newSourceURL = sourceUrlBuffer.getText();
    let newDestinationPath = destinationPathBuffer.getText();
    if (newSourceURL === '' || newDestinationPath === '') {
      return;
    }
    return await props.request.accept(newSourceURL, newDestinationPath);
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
          buffer={sourceUrlBuffer}
        />
      </label>

      <label class="github-DialogLabel">
        To directory
        <TabbableTextEditor
          tabGroup={tabGroup}
          class="github-Clone-destinationPath"
          mini
          readOnly={props.inProgress}
          buffer={destinationPathBuffer}
        />
      </label>
    </DialogView>
  );
}
