import { TextBuffer } from 'atom';
import { CompositeDisposable } from 'event-kit';
import path from 'path';

import CreateDialogView from '../views/create-dialog-view';

export function CreateDialogController (props) {
  const projectHome = props.config.get('core.projectHome');
  const repoName = new TextBuffer()
}
