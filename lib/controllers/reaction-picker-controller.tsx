import { Disposable } from 'atom';
import { Accessor } from 'solid-js';

import { GraphQLEnum } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';
import ReactionPickerView from '../views/reaction-picker-view';

type ReactionContent = GraphQLEnum<'ReactionContent'>;

interface ReactionPickerControllerProps {
  addReaction: ActionMethods['addReaction'];
  removeReaction: ActionMethods['removeReaction'];
  viewerReacted: Array<ReactionContent>;

  /** If a tooltip is showing, this accessor will hold its disposable. */
  tooltipHolder: Accessor<Disposable | undefined>;
}

export default function ReactionPickerController(
  props: ReactionPickerControllerProps
) {
  const addReactionAndClose = async (content: ReactionContent) => {
    await props.addReaction(content);
    props.tooltipHolder()?.dispose();
  };

  const removeReactionAndClose = async (content: ReactionContent) => {
    await props.removeReaction(content);
    props.tooltipHolder()?.dispose();
  };

  return (
    <ReactionPickerView
      addReactionAndClose={addReactionAndClose}
      removeReactionAndClose={removeReactionAndClose}
      {...props}
    />
  );
}
