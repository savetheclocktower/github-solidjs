import { Disposable, TooltipManager } from 'atom';
import cx from 'classnames';
import { For, Show, createSignal } from 'solid-js';

import Tooltip from '../atom/tooltip';

import ReactionPickerController from '../controllers/reaction-picker-controller';

import { FragmentOf, graphql, readFragment } from '../graphql/index';
import { reactionTypeToEmoji } from '../helpers';
import { ActionMethods } from '../types/action-methods';

export const EMOJI_REACTIONS_VIEW_REACTABLE = graphql(`
  fragment emojiReactionsView_reactable on Reactable {
    id
    reactionGroups {
      content
      viewerHasReacted
      reactors {
        totalCount
      }
    }
    viewerCanReact
  }
`);

interface EmojiReactionsViewProps {
  reactable: FragmentOf<typeof EMOJI_REACTIONS_VIEW_REACTABLE>;

  tooltips: TooltipManager;

  addReaction: ActionMethods['addReaction'];
  removeReaction: ActionMethods['removeReaction'];
}

export default function EmojiReactionsView(props: EmojiReactionsViewProps) {
  const reactable = () =>
    readFragment(EMOJI_REACTIONS_VIEW_REACTABLE, props.reactable);
  const viewerReacted = () => {
    let groups = reactable().reactionGroups;
    if (!groups) return [];
    return groups
      .filter((group) => group.viewerHasReacted)
      .map((group) => group.content);
  };

  const groups = () => reactable().reactionGroups ?? [];

  const shouldShowAddButton = () => {
    return (
      groups().length === 0 || groups().some((g) => g.reactors.totalCount === 0)
    );
  };

  const [refTooltip, setRefTooltip] = createSignal<Disposable | undefined>();
  let refAddButton: HTMLButtonElement | undefined;

  return (
    <div class="github-EmojiReactions btn-toolbar">
      <Show when={shouldShowAddButton()}>
        <div class="btn-group">
          <button
            class="github-EmojiReactions-add btn icon icon-smiley"
            ref={refAddButton}
            disabled={!reactable().viewerCanReact}
          />
          <Tooltip
            manager={props.tooltips}
            target={refAddButton}
            trigger="click"
            class="github-Popover"
            ref={setRefTooltip}
          >
            <ReactionPickerController
              viewerReacted={viewerReacted()}
              addReaction={props.addReaction}
              removeReaction={props.removeReaction}
              tooltipHolder={refTooltip}
            />
          </Tooltip>
        </div>
      </Show>
      <div class="btn-group">
        <For each={groups()}>
          {(group) => {
            const emoji = reactionTypeToEmoji[group.content];
            if (!emoji) return null;
            if (group.reactors.totalCount === 0) return null;

            const className = cx(
              'github-EmojiReactions-group',
              'btn',
              group.content.toLowerCase(),
              { selected: group.viewerHasReacted }
            );

            const toggle = !group.viewerHasReacted
              ? () => props.addReaction(group.content)
              : () => props.removeReaction(group.content);

            const disabled = !reactable().viewerCanReact;

            return (
              <button class={className} onClick={toggle} disabled={disabled}>
                {reactionTypeToEmoji[group.content]} &nbsp;{' '}
                {group.reactors.totalCount}
              </button>
            );
          }}
        </For>
      </div>
    </div>
  );
}
