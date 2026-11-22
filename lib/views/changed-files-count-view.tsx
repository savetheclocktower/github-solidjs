import { mergeProps, Show } from 'solid-js';

import Octicon from '../atom/octicon';

interface ChangedFilesCountViewProps {
  changedFilesCount: number;
  mergeConflictsPresent?: boolean;
  didClick(): unknown;
}

export default function ChangedFilesCountView(
  rawProps: ChangedFilesCountViewProps
) {
  const props = mergeProps(
    {
      changedFilesCount: 0,
      mergeConflictsPresent: false,
      didClick: () => {}
    },
    rawProps
  );

  const handleClick = () => props.didClick();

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
