import { createEffect, For } from 'solid-js';
import path from 'path';

import Octicon from '../atom/octicon';
import { AbstractAuthor } from '../models/author';

// committer: AuthorPropType.isRequired,
//
// // Workspace
// workdir: PropTypes.string,
// workdirs: PropTypes.shape({[Symbol.iterator]: PropTypes.func.isRequired}).isRequired,
// contextLocked: PropTypes.bool.isRequired,
// changingWorkDir: PropTypes.bool.isRequired,
// changingLock: PropTypes.bool.isRequired,
//
// // Event Handlers
// handleAvatarClick: PropTypes.func,
// handleWorkDirSelect: PropTypes.func,
// handleLockToggle: PropTypes.func,

interface GitTabHeaderViewProps {
  committer: AbstractAuthor
  workdir?: string
  workdirs: Iterable<string>
  contextLocked: boolean
  changingWorkDir: boolean
  changingLock: boolean

  handleAvatarClick: (event: MouseEvent) => unknown
  handleWorkDirSelect: (event: Event) => unknown
  handleLockToggle: (event: Event) => unknown
}

export default function GitTabHeaderView(props: GitTabHeaderViewProps) {
  let lockIcon = () => props.contextLocked ? 'lock' : 'unlock';
  let lockToggleTitle = () => props.contextLocked ?
    'Change repository with the dropdown' :
    'Follow the active pane item';
  let email = () => props.committer.getEmail();
  let avatarUrl = () => props.committer.getAvatarUrl();
  let name = () => props.committer.getFullName();

  createEffect(() => {
    console.log('[GitTabHeaderView] workdirs:', Array.from(props.workdirs));
  });

  return (
    <header class="github-Project">
      <button class="github-Project-avatarBtn" onClick={props.handleAvatarClick}>
        <img class="github-Project-avatar"
          src={avatarUrl() || 'atom://github/img/avatar.svg'}
          title={`${name()} ${email()}`}
          alt={`${name()}'s avatar`}
        />
      </button>
      <select
        class="github-Project-path input-select"
        value={props.workdir || ''}
        onChange={props.handleWorkDirSelect}
        disabled={props.changingWorkDir}
      >
        <For each={Array.from(props.workdirs)}>
          {workdir => (
            <option value={path.normalize(workdir)}>
              {path.basename(workdir)}
            </option>
          )}
        </For>
      </select>
      <button class="github-Project-lock btn btn-small"
        onClick={props.handleLockToggle}
        disabled={props.changingLock}
        title={lockToggleTitle()}>
        <Octicon icon={lockIcon()} />
      </button>
    </header>
  );
}
