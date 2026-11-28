import cx from 'classnames';
import { createMemo, mergeProps, Show } from 'solid-js';

import Tooltip from '../atom/tooltip';

import { AbstractBranch } from '../models/branch';
import { AbstractRemote } from '../models/remote';

type TileState = {
  tooltip: string;
  icon: string;
  text: string;
  iconAnimation?: string;
  secondaryIcon?: string;
  secondaryText?: string;
  onClick?(event: MouseEvent): unknown;
};

function getIconClass(icon: string | undefined, animation?: string) {
  if (!icon) return '';
  return cx('github-PushPull-icon', 'icon', `icon-${icon}`, {
    [`animate-${animation}`]: !!animation
  });
}

const NULL_TILE_STATE: TileState = Object.freeze({
  tooltip: '',
  icon: '',
  text: ''
});

interface PushPullViewProps {
  currentBranch: AbstractBranch;
  currentRemote: AbstractRemote;

  isSyncing?: boolean;
  isFetching?: boolean;
  isPulling?: boolean;
  isPushing?: boolean;
  aheadCount?: number;
  behindCount?: number;

  push(options: { force?: boolean; setUpstream?: boolean }): unknown;
  pull(): unknown;
  fetch(): unknown;

  originExists?: boolean;
}

export default function PushPullView(rawProps: PushPullViewProps) {
  let props: Required<PushPullViewProps> = mergeProps(
    {
      isSyncing: false,
      isFetching: false,
      isPulling: false,
      isPushing: false,
      behindCount: 0,
      aheadCount: 0,
      originExists: false
    },
    rawProps
  );

  let refTileNode: HTMLDivElement | undefined;

  const onClickPush = (event: MouseEvent) => {
    if (props.isSyncing) return;
    props.push({
      force: event.metaKey || event.ctrlKey,
      setUpstream: !props.currentRemote.isPresent()
    });
  };

  const onClickPull = (_event: MouseEvent) => {
    if (props.isSyncing) return;
    props.pull();
  };

  const onClickPushPull = (event: MouseEvent) => {
    if (props.isSyncing) return;

    if (event.metaKey || event.ctrlKey) {
      props.push({ force: true });
    } else {
      props.pull();
    }
  };

  const onClickPublish = (_event: MouseEvent) => {
    if (props.isSyncing) return;
    props.push({
      setUpstream: !props.currentRemote.isPresent()
    });
  };

  const onClickFetch = (_event: MouseEvent) => {
    if (props.isSyncing) return;
    props.fetch();
  };

  const tileStates = createMemo(() => {
    const modKey = process.platform === 'darwin' ? 'Cmd' : 'Ctrl';
    return {
      fetching: {
        tooltip: 'Fetching from remote',
        icon: 'sync',
        text: 'Fetching',
        iconAnimation: 'rotate'
      },
      pulling: {
        tooltip: 'Pulling from remote',
        icon: 'arrow-down',
        text: 'Pulling',
        iconAnimation: 'down'
      },
      pushing: {
        tooltip: 'Pushing to remote',
        icon: 'arrow-up',
        text: 'Pushing',
        iconAnimation: 'up'
      },
      ahead: {
        onClick: onClickPush,
        tooltip: `Click to push<br />${modKey}-click to force push<br />Right-click for more`,
        icon: 'arrow-up',
        text: `Push ${props.aheadCount}`
      },
      behind: {
        onClick: onClickPull,
        tooltip: 'Click to pull<br />Right-click for more',
        icon: 'arrow-down',
        text: `Pull ${props.behindCount}`
      },
      aheadBehind: {
        onClick: onClickPushPull,
        tooltip: `Click to pull<br />${modKey}-click to force push<br />Right-click for more`,
        icon: 'arrow-down',
        text: `Pull ${props.behindCount}`,
        secondaryIcon: 'arrow-up',
        secondaryText: `${props.aheadCount} `
      },
      published: {
        onClick: onClickFetch,
        tooltip: 'Click to fetch<br />Right-click for more',
        icon: 'sync',
        text: 'Fetch'
      },
      unpublished: {
        onClick: onClickPublish,
        tooltip:
          'Click to set up a remote tracking branch<br />Right-click for more',
        icon: 'cloud-upload',
        text: 'Publish'
      },
      noRemote: {
        tooltip: 'There is no remote named "origin"',
        icon: 'stop',
        text: 'No remote'
      },
      detached: {
        tooltip: 'Create a branch if you wish to push your work anywhere',
        icon: 'stop',
        text: 'Not on branch'
      }
    };
  });

  const isAhead = () => props.aheadCount > 0;
  const isBehind = () => props.behindCount > 0;
  const isUnpublished = () => !props.currentRemote.isPresent();
  const isDetached = () => props.currentBranch.isDetached();
  const isFetching = () => props.isFetching;
  const isPulling = () => props.isPulling;
  const isPushing = () => props.isPushing;
  const hasOrigin = () => !!props.originExists;

  const tileState = createMemo<TileState | null>(() => {
    let states = tileStates();
    if (isFetching()) {
      return states.fetching;
    } else if (isPulling()) {
      return states.pulling;
    } else if (isPushing()) {
      return states.pushing;
    } else if (isAhead() && !isBehind() && !isUnpublished()) {
      return states.ahead;
    } else if (isBehind() && !isAhead() && !isUnpublished()) {
      return states.behind;
    } else if (isBehind() && isAhead() && !isUnpublished()) {
      return states.aheadBehind;
    } else if (!isBehind() && !isAhead() && !isUnpublished() && !isDetached()) {
      return states.published;
    } else if (isUnpublished() && !isDetached() && hasOrigin()) {
      return states.unpublished;
    } else if (isUnpublished() && !isDetached() && !hasOrigin()) {
      return states.noRemote;
    } else if (isDetached()) {
      return states.detached;
    }
    return null;
  });

  const classNames = () =>
    cx('github-PushPull', 'inline-block', {
      'github-branch-detached': isDetached()
    });

  return (
    <div
      onClick={(event) => tileState()?.onClick?.(event)}
      ref={refTileNode}
      class={classNames()}
    >
      <Show when={!!tileState()}>
        <>
          <span>
            <Show when={!!tileState()!.secondaryText}>
              <span class="secondary">
                <span class={getIconClass(tileState()!.secondaryIcon)} />
                {tileState()!.secondaryText}
              </span>
            </Show>
            <span
              class={getIconClass(
                tileState()!.icon,
                tileState()!.iconAnimation
              )}
            />
            {tileState()!.text}
          </span>
          <Tooltip target={refTileNode} title={tileState()!.tooltip} />
        </>
      </Show>
    </div>
  );
}
