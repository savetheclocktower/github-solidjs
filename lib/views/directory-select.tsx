// @ts-ignore
import remote from '@electron/remote';
import { TabbableTextEditor, TabbableButton } from './tabbable';
import { CommandRegistry, TextBuffer } from 'atom';
import TabGroup from '../tab-group';
import { mergeProps } from 'solid-js';

const { dialog } = remote;

interface DirectorySelectProps {
  buffer: TextBuffer;
  disabled?: boolean;
  showOpenDialog?(): unknown;
  tabGroup: TabGroup;

  // Atom environment
  commands: CommandRegistry;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}

export default function DirectorySelect (rawProps: DirectorySelectProps) {
  const props = mergeProps({
    disabled: false,
    showOpenDialog: (...args: unknown[]) => dialog.showOpenDialog(...args)
  }, rawProps);

  const chooseDirectory = async () => {
    let { filePaths } = await props.showOpenDialog(props.currentWindow, {
      defaultPath: props.buffer.getText(),
      properties: [
        'openDirectory',
        'createDirectory',
        'promptToCreate'
      ]
    });
    if (filePaths.length) {
      props.buffer.setText(filePaths[0]);
    }
  };

  return (
    <div class="github-Dialog-row">
      <TabbableTextEditor
        class="github-DirectorySelect-destinationPath"
        mini={true}
        tabGroup={props.tabGroup}
        commands={props.commands}
        readOnly={props.disabled}
        buffer={props.buffer}
      />
      <TabbableButton
        class="btn icon icon-file-directory github-Dialog-rightBumper"
        tabGroup={props.tabGroup}
        commands={props.commands}
        disabled={props.disabled}
        onClick={chooseDirectory}
      />
    </div>
  );
}
