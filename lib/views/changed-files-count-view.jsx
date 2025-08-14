import { Show, mergeProps } from 'solid-js';
import Octicon from '../atom/octicon';

// changedFilesCount: number
// didClick: function
// mergeConflictsPresent?: boolean

export default function ChangedFilesCountView (rawProps) {
  const props = mergeProps({
    changedFilesCount: 0,
    mergeConflictsPresent: false,
    didClick: () => {}
  }, rawProps);

  const handleClick = () => {
    // TODO: Reporter proxy?
    props.didClick();
  };

  return (
    <button
      type="button"
      class="github-ChangedFilesCount inline-block"
      onClick={handleClick}
    >
      <Octicon icon="git-commit" />
      Git ({props.changedFilesCount})
      <Show when={props.mergeConflictsPresent}>
        <Octicon icon="alert" />
      </Show>
    </button>
  );
}
