import { TextBuffer, Workspace } from 'atom';
import { mergeProps } from 'solid-js';


import { GitError } from '../git-shell-out-strategy';
import { useModelValue } from '../hooks/use-model-value';
import IssueishDetailItem from '../items/issueish-detail-item';
import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import { TabbableTextEditor } from './tabbable';

const ISSUEISH_URL_REGEX =
  /^(?:https?:\/\/)?(github.com)\/([^/]+)\/([^/]+)\/(?:issues|pull)\/(\d+)/;

/** Opens the issue or pull request at `issueishURL` in a detail item. */
export async function openIssueishItem(
  issueishURL: string,
  workdir: string,
  workspace: Workspace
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
}

export default function OpenIssueishDialog(rawProps: OpenIssueishDialogProps) {
  const props: OpenIssueishDialogProps & { inProgress: boolean } = mergeProps(
    {
      inProgress: false
    },
    rawProps
  );
  const urlBuffer = new TextBuffer();

  const acceptEnabled = useModelValue(
    () => urlBuffer,
    (buffer) => !buffer.isEmpty(),
    (buffer, cb) => buffer.onDidChange(cb)
  );

  const tabGroup = new TabGroup();

  const accept = () => {
    const issueishURL = urlBuffer.getText();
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
    >
      <label class="github-DialogLabel">
        Issue or pull request URL:
        <TabbableTextEditor
          tabGroup={tabGroup}
          autofocus
          mini
          class="github-OpenIssueish-url"
          buffer={urlBuffer}
        />
      </label>
    </DialogView>
  );
}
