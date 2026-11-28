import * as path from 'path';
import { createEffect, For } from 'solid-js';

import Octicon from '../atom/octicon';

import { AbstractAuthor } from '../models/author';

import Console from '../utils/console';

const DEBUG = false;
const CONSOLE = new Console('[GithubTabHeaderView]', { enabled: DEBUG });

interface GithubTabHeaderViewProps {
  user: AbstractAuthor;

  // Workspace
  workdir: string;
  workdirs: Iterable<string>;
  contextLocked: boolean;
  changingWorkDir: boolean;
  changingLock: boolean;
  handleWorkDirChange(event: Event): void;
  handleLockToggle(): void;
}

export default function GithubTabHeaderView(props: GithubTabHeaderViewProps) {
  let login = () => props.user.getLogin();
  let avatarUrl = () => props.user.getAvatarUrl();

  const lockIcon = () => (props.contextLocked ? 'lock' : 'unlock');
  const lockToggleTitle = () =>
    props.contextLocked
      ? 'Change repository with the dropdown'
      : 'Follow the active pane item';

  createEffect(() => {
    CONSOLE.log('Workdirs?', props.workdirs);
  });

  return (
    <header class="github-Project">
      <img
        class="github-Project-avatar"
        src={avatarUrl() || 'atom://github/img/avatar.svg'}
        title={`@${login()}`}
        alt={`@${login()}’s avatar`}
      />
      <select
        class="github-Project-path input-select"
        value={props.workdir || ''}
        disabled={props.changingWorkDir}
        onChange={props.handleWorkDirChange}
      >
        <For each={Array.from(props.workdirs)}>
          {(workdir) => (
            <option value={path.normalize(workdir)}>
              {path.basename(workdir)}
            </option>
          )}
        </For>
      </select>
      <button
        class="github-Project-lock btn btn-small"
        onClick={props.handleLockToggle}
        disabled={props.changingLock}
        title={lockToggleTitle()}
      >
        <Octicon icon={lockIcon()} />
      </button>
    </header>
  );
}
