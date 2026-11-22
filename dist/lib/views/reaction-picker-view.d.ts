import { ReactionContent } from '@octokit/graphql-schema';
import { JSX } from 'solid-js/jsx-runtime';
import { ActionMethods } from '../types/action-methods';
interface ReactionPickerViewProps {
    viewerReacted: Array<ReactionContent>;
    addReactionAndClose: ActionMethods['addReaction'];
    removeReactionAndClose: ActionMethods['removeReaction'];
}
export default function ReactionPickerView(props: ReactionPickerViewProps): JSX.Element;
export {};
