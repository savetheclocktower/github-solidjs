import { CommandRegistry, TextBuffer, Workspace } from 'atom';
import { createSignal, mergeProps, onCleanup } from 'solid-js';

import { GitError } from '../git-shell-out-strategy';
import IssueishDetailItem from '../items/issueish-detail-item';
import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import { TabbableTextEditor } from './tabbable';

const ISSUEISH_URL_REGEX =
  /^(?:https?:\/\/)?(github.com)\/([^/]+)\/([^/]+)\/(?:issues|pull)\/(\d+)/;

export async function openIssueishItem(
  issueishURL: string,
  { workspace, workdir }: { workspace: Workspace; workdir: string }
) {
  const matches = ISSUEISH_URL_REGEX.exec(issueishURL);
  if (!matches) {
    throw new Error('Not a valid issue or pull request URL');
  }
  const [_, host, owner, repo, number] = matches;
  const uri = IssueishDetailItem.buildURI({
    host,
    owner,
    repo,
    number: Number(number),
    workdir
  });
  const item = await workspace.open(uri, { searchAllPanes: true });
  return item;
}

interface OpenIssueishDialogProps {
  // Model
  request: {
    getParams(): unknown;
    accept(text: string): unknown;
    cancel(): unknown;
  };
  inProgress?: boolean;
  error?: GitError;

  // Atom environment
  commands: CommandRegistry;
  workspace: Workspace;
}

export default function OpenIssueishDialog(rawProps: OpenIssueishDialogProps) {
  const props: OpenIssueishDialogProps & { inProgress: boolean } = mergeProps(
    {
      inProgress: false
    },
    rawProps
  );
  const [acceptEnabled, setAcceptEnabled] = createSignal(false);
  const url = new TextBuffer();
  const didChangeUrl = () => {
    const enabled = !url.isEmpty();
    if (acceptEnabled() !== enabled) {
      setAcceptEnabled(enabled);
    }
  };
  const sub = url.onDidChange(didChangeUrl);
  onCleanup(() => sub?.dispose());

  const tabGroup = new TabGroup();

  const accept = () => {
    const issueishURL = url.getText();
    if (issueishURL.length === 0) {
      return Promise.resolve();
    }

    return props.request.accept(issueishURL);
  };

  return (
    <DialogView
      acceptEnabled={acceptEnabled()}
      acceptClassName="icon icon-git-pull-request"
      acceptText="Open Issue or Pull Request"
      accept={accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress}
      error={props.error}
      workspace={props.workspace}
      commands={props.commands}
    >
      <label class="github-DialogLabel">
        Issue or pull request URL:
        <TabbableTextEditor
          tabGroup={tabGroup}
          commands={props.commands}
          autofocus
          mini
          class="github-OpenIssueish-url"
          buffer={url}
        />
      </label>
    </DialogView>
  );
}
