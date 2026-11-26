import { JSX } from 'solid-js/jsx-runtime';
import { GraphQLEnum } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';
type ReactionContent = GraphQLEnum<'ReactionContent'>;
interface ReactionPickerViewProps {
    viewerReacted: Array<ReactionContent>;
    addReactionAndClose: ActionMethods['addReaction'];
    removeReactionAndClose: ActionMethods['removeReaction'];
}
export default function ReactionPickerView(props: ReactionPickerViewProps): JSX.Element;
export {};
