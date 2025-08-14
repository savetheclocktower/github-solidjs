import { Show } from 'solid-js';
import cx from 'classnames';

import CommitDetailItem from '../items/commit-detail-item';
import IssueishDetailItem from '../items/issueish-detail-item';

// title: PropTypes.string.isRequired,
// actionIcon: PropTypes.string.isRequired,
// actionText: PropTypes.string.isRequired,
//
// action: PropTypes.func.isRequired,
//
// children: PropTypes.element.isRequired,
// itemType: ItemTypePropType.isRequired,
export default function FilePatchMetaView (props) {

  const isCommitOrIssueishDetailItem = () => {
    return [CommitDetailItem, IssueishDetailItem].includes(props.itemType);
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
