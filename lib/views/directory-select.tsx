import remote from '@electron/remote';
import { TextBuffer } from 'atom';
import {
  type BaseWindow,
  type OpenDialogOptions,
  OpenDialogReturnValue
} from 'electron';
import { mergeProps } from 'solid-js';

import { useAtom } from '../atom-environment';

import TabGroup from '../tab-group';

import { TabbableButton, TabbableTextEditor } from './tabbable';

const { dialog } = remote;

interface DirectorySelectProps {
  buffer: TextBuffer;
  disabled?: boolean;
  showOpenDialog?(
    window: BaseWindow,
    options: OpenDialogOptions
  ): Promise<OpenDialogReturnValue>;
  tabGroup: TabGroup;
}

export default function DirectorySelect(rawProps: DirectorySelectProps) {
  const { getCurrentWindow } = useAtom();
  const currentWindow = getCurrentWindow();
  const props = mergeProps(
    {
      disabled: false,
      showOpenDialog: (window: BaseWindow, options: OpenDialogOptions) =>
        dialog.showOpenDialog(window, options)
    },
    rawProps
  );

  const chooseDirectory = async () => {
    let result = await props.showOpenDialog(currentWindow, {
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
        readOnly={props.disabled}
        buffer={props.buffer}
      />
      <TabbableButton
        class="btn icon icon-file-directory github-Dialog-rightBumper"
        tabGroup={props.tabGroup}
        disabled={props.disabled}
        onClick={chooseDirectory}
      />
    </div>
  );
}
