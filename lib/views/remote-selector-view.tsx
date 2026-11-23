import { For } from 'solid-js';

import { AbstractBranch } from '../models/branch';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';

interface RemoteSelectorViewProps {
  /** The repository's GitHub remotes. */
  remotes: RemoteSet;
  currentBranch: AbstractBranch;
  selectRemote(event: MouseEvent, remote: AbstractRemote): unknown;
}

/**
 * The GitHub tab's view for a repository with several GitHub remotes and none
 * chosen yet. Choosing one records it in `atomGithub.currentRemote`.
 */
export default function RemoteSelectorView(props: RemoteSelectorViewProps) {
  return (
    <div class="github-RemoteSelector">
      <div class="github-GitHub-LargeIcon icon icon-mirror" />
      <h1>Select a Remote</h1>
      <div class="initialize-repo-description">
        <span>
          This repository has multiple remotes hosted at GitHub.com. Select a
          remote to see pull requests associated with the{' '}
          <strong>{props.currentBranch.getName()}</strong> branch:
        </span>
      </div>

      <ul>
        <For each={Array.from(props.remotes)}>
          {(remote) => (
            <li>
              <button
                class="btn btn-primary"
                onClick={(event) => props.selectRemote(event, remote)}
              >
                {remote.getName()} ({remote.getOwner()}/{remote.getRepo()})
              </button>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}
