import { Disposable } from 'atom';
import { Accessor } from 'solid-js';
import { GraphQLEnum } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';
type ReactionContent = GraphQLEnum<'ReactionContent'>;
interface ReactionPickerControllerProps {
    addReaction: ActionMethods['addReaction'];
    removeReaction: ActionMethods['removeReaction'];
    viewerReacted: Array<ReactionContent>;
    /** If a tooltip is showing, this accessor will hold its disposable. */
    tooltipHolder: Accessor<Disposable | undefined>;
}
export default function ReactionPickerController(props: ReactionPickerControllerProps): import("solid-js").JSX.Element;
export {};
