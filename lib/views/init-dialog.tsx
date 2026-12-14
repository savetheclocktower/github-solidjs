import { TextBuffer } from 'atom';
import { createSignal, For } from 'solid-js';

import { GitError } from '../git-shell-out-strategy';
import { useModelValue } from '../hooks/use-model-value';
import { isObjectFormat, ObjectFormat } from '../object-format';
import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import { TabbableInput, TabbableTextEditor } from './tabbable';

const OBJECT_FORMAT_LABELS: [ObjectFormat, string][] = [
  ['sha1', 'SHA-1'],
  ['sha256', 'SHA-256']
];

interface InitDialogProps {
  request: {
    getParams(): Record<string, string>;
    accept(path: string, objectFormat: ObjectFormat): unknown;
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

  // Preselect the hash algorithm a bare `git init` would use.
  const defaultObjectFormat = props.request.getParams().defaultObjectFormat;
  const [objectFormat, setObjectFormat] = createSignal<ObjectFormat>(
    isObjectFormat(defaultObjectFormat) ? defaultObjectFormat : 'sha1'
  );
  const didChangeObjectFormat = (event: Event) => {
    const value = (event.target as HTMLInputElement | null)?.value;
    if (isObjectFormat(value)) setObjectFormat(value);
  };

  const destinationValue = useModelValue(
    () => destinationPathBuffer,
    (buffer) => buffer.getText(),
    (buffer, cb) => buffer.onDidChange(cb)
  );

  let accept = () => {
    if (destinationValue().length === 0) {
      return Promise.resolve();
    }
    return props.request.accept(destinationValue(), objectFormat());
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
      <div class="github-Init-objectFormat block">
        <span class="github-Init-objectFormatHeading">Hash algorithm:</span>
        <For each={OBJECT_FORMAT_LABELS}>
          {([value, label]) => (
            <label class="github-Init-objectFormatOption input-label">
              <TabbableInput
                tabGroup={tabGroup}
                class="input-radio"
                type="radio"
                name="objectFormat"
                value={value}
                checked={objectFormat() === value}
                disabled={props.inProgress}
                onChange={didChangeObjectFormat}
              />
              {label}
            </label>
          )}
        </For>
      </div>
    </DialogView>
  );
}
