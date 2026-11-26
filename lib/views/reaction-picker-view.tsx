import cx from 'classnames';
import { JSX } from 'solid-js/jsx-runtime';

import { GraphQLEnum } from '../graphql/index';
import { reactionTypeToEmoji } from '../helpers';
import { ActionMethods } from '../types/action-methods';

type ReactionContent = GraphQLEnum<'ReactionContent'>;

const CONTENT_TYPES: Array<ReactionContent> = Object.keys(
  reactionTypeToEmoji
) as Array<ReactionContent>;
const EMOJI_COUNT = CONTENT_TYPES.length;
const EMOJI_PER_ROW = 4;
const EMOJI_ROWS = Math.ceil(EMOJI_COUNT / EMOJI_PER_ROW);

interface ReactionPickerViewProps {
  viewerReacted: Array<ReactionContent>;

  addReactionAndClose: ActionMethods['addReaction'];
  removeReactionAndClose: ActionMethods['removeReaction'];
}

export default function ReactionPickerView(props: ReactionPickerViewProps) {
  let viewerReactedSet = () => new Set(props.viewerReacted);

  const emojiRows = () => {
    let result: JSX.Element = [];
    for (let row = 0; row < EMOJI_ROWS; row++) {
      let emojiButtons: JSX.Element[] = [];

      for (let column = 0; column < EMOJI_PER_ROW; column++) {
        let emojiIndex = row * EMOJI_PER_ROW + column;
        if (emojiIndex >= CONTENT_TYPES.length) break;

        let content = CONTENT_TYPES[emojiIndex];
        let toggle = !viewerReactedSet().has(content)
          ? () => props.addReactionAndClose(content)
          : () => props.removeReactionAndClose(content);

        const className = cx('github-ReactionPicker-reaction', 'btn', {
          selected: viewerReactedSet().has(content)
        });

        emojiButtons.push(
          <button class={className} onClick={toggle}>
            {reactionTypeToEmoji[content]}
          </button>
        );
      }
      result.push(
        <p class="github-ReactionPicker-row inline-block-tight">
          {emojiButtons}
        </p>
      );
    }
    return result;
  };

  return <div class="github-ReactionPicker">{emojiRows()}</div>;
}
