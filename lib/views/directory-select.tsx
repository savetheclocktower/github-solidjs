import remote from '@electron/remote';
import { CommandRegistry, TextBuffer } from 'atom';
import { type BaseWindow, type OpenDialogOptions } from 'electron';
import { mergeProps } from 'solid-js';

import TabGroup from '../tab-group';

import { TabbableButton, TabbableTextEditor } from './tabbable';

const { dialog } = remote;

interface DirectorySelectProps {
  buffer: TextBuffer;
  disabled?: boolean;
  showOpenDialog?(): unknown;
  tabGroup: TabGroup;

  // Atom environment
  commands: CommandRegistry;
  currentWindow: BaseWindow;
}

export default function DirectorySelect(rawProps: DirectorySelectProps) {
  const props = mergeProps(
    {
      disabled: false,
      showOpenDialog: (window: BaseWindow, options: OpenDialogOptions) =>
        dialog.showOpenDialog(window, options)
    },
    rawProps
  );

  const chooseDirectory = async () => {
    let result = await props.showOpenDialog(props.currentWindow, {
      defaultPath: props.buffer.getText(),
      properties: ['openDirectory', 'createDirectory', 'promptToCreate']
    });
    let { filePaths } = result as { filePaths: string[] };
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
