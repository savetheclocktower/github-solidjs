import { JSX, Show } from 'solid-js';
import cx from 'classnames';

interface FilePatchMetaViewProps {
  title: string;
  actionIcon: string;
  actionText: string;

  action(): unknown;

  children: JSX.Element;
  itemType: string;
}

export default function FilePatchMetaView (props: FilePatchMetaViewProps) {

  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };

  const metaButtonClassNames = () => cx(
    'github-FilePatchView-metaButton',
    'icon',
    props.actionIcon
  );

  return (
    <div class="github-FilePatchView-meta">
      <div class="github-FilePatchView-metaContainer">
        <header class="github-FilePatchView-metaHeader">
          <h3 class="github-FilePatchView-metaTitle">{props.title}</h3>
          <Show when={!isCommitOrIssueishDetailItem()}>
            <div class="github-FilePatchView-metaControls">
              <button
                class={metaButtonClassNames()}
                onClick={props.action}>
                {props.actionText}
              </button>
            </div>
          </Show>
        </header>
        <div class="github-FilePatchView-metaDetails">
          {props.children}
        </div>
      </div>
    </div>
  );
}
