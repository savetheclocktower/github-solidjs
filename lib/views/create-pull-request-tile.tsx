import cx from 'classnames';
import { Match, Show, Switch } from 'solid-js';

import Octicon from '../atom/octicon';

import BranchSet from '../models/branch-set';
import { AbstractRemote } from '../models/remote';

interface CreatePullRequestTileProps {
  // Only the repository's default branch is used.
  repository?: {
    defaultBranchRef: { prefix: string; name: string } | null;
  } | null;
  remote: AbstractRemote;
  branches: BranchSet;
  aheadCount?: number;
  pushInProgress: boolean;

  onCreatePr(): void;
}

export default function CreatePullRequestTile(
  props: CreatePullRequestTileProps
) {
  const isRepositoryNotFound = () => !props.repository;
  const isDetachedHead = () => !props.branches.getHeadBranch().isPresent();
  const hasNoDefaultRef = () => !props.repository?.defaultBranchRef;
  const defaultRef = () => {
    if (!props.repository) return null;
    let defRef = props.repository.defaultBranchRef;
    return defRef ?? null;
  };
  const isOnDefaultRef = () => {
    let defRef = defaultRef();
    if (!defRef) return false;

    let currentBranch = props.branches.getHeadBranch();
    return (
      currentBranch.getPush().getRemoteRef() ===
      `${defRef.prefix}${defRef.name}`
    );
  };
  const isSameAsDefaultRef = () => {
    let defRef = defaultRef();
    if (!defRef) return false;

    let currentBranch = props.branches.getHeadBranch();
    let mainBranches = props.branches.getPushSources(
      props.remote.getName(),
      `${defRef.prefix}${defRef.name}`
    );
    return mainBranches.some((branch) => {
      return branch.getSha() === currentBranch.getSha();
    });
  };
  const pushesToDifferentRemote = () => {
    let p = props.branches.getHeadBranch().getPush();
    if (!p.isRemoteTracking()) return false;

    const pushRemoteName = p.getRemoteName();
    return pushRemoteName !== props.remote.getName();
  };

  const hasUpstreamBranch = () => {
    return props.branches.getHeadBranch().getUpstream().isPresent();
  };

  const classNames = () => cx('github-CreatePullRequestTile-message');

  const createPrMessage = () => {
    if (props.pushInProgress) {
      return 'Pushing…';
    } else if (!hasUpstreamBranch() || pushesToDifferentRemote()) {
      return 'Publish + open new pull request';
    } else if ((props.aheadCount ?? 0) > 0) {
      return 'Push + open new pull request';
    }
    return 'Open new pull request';
  };

  return (
    <Switch>
      <Match when={isRepositoryNotFound()}>
        <div class={classNames()}>
          <strong>Repository not found</strong> for the remote{' '}
          <code>{props.remote.getName()}</code>.
          <Divider />
          <Octicon icon="link" />
          Do you need to update your <strong>remote URL</strong>?
        </div>
      </Match>

      <Match when={isDetachedHead()}>
        <div class={classNames()}>
          You are not currently on <strong>any branch</strong>.
          <Divider />
          <Octicon icon="git-branch" />
          <strong>Create a new branch</strong>&nbsp; to share your work with a
          pull request.
        </div>
      </Match>

      <Match when={hasNoDefaultRef()}>
        <div class={classNames()}>
          The repository at remote <code>{props.remote.getName()}</code> is{' '}
          <strong>empty</strong>.
          <Divider />
          <Octicon icon="arrow-up" />
          <strong>Push a main branch</strong> to begin sharing your work.
        </div>
      </Match>

      <Match when={isOnDefaultRef()}>
        <div class={classNames()}>
          You are currently on your repository's <strong>default branch</strong>
          .
          <Divider />
          <Octicon icon="git-branch" />
          <strong>Checkout or create a new branch</strong>&nbsp; to share your
          work with a pull request.
        </div>
      </Match>

      <Match when={isSameAsDefaultRef()}>
        <div class={classNames()}>
          Your current branch <strong>has not moved</strong> from the
          repository's default branch.
          <Divider />
          <Octicon icon="git-commit" />
          <strong>Make some commits</strong>&nbsp; to share your work with a
          pull request.
        </div>
      </Match>

      <Match when={true}>
        <div>
          <Show when={pushesToDifferentRemote()}>
            <div class={classNames()}>
              Your current branch is <strong>configured</strong> to push to the
              remote{' '}
              <code>
                {props.branches.getHeadBranch().getPush().getRemoteName()}
              </code>
              .
              <Divider />
              <Octicon icon="cloud-upload" />
              <strong>Publish</strong> it to{' '}
              <code>{props.remote.getName()}</code> instead?
            </div>
          </Show>

          <div class="github-CreatePullRequestTile-controls">
            <button
              class="github-CreatePullRequestTile-createPr btn btn-primary"
              onClick={props.onCreatePr}
              disabled={props.pushInProgress}
            >
              {createPrMessage()}
            </button>
          </div>
        </div>
      </Match>
    </Switch>
  );
}

function Divider() {
  return <hr class="github-CreatePullRequestTile-divider" />;
}
