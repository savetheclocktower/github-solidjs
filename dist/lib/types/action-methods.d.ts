import { CommandEvent } from 'atom';
import { GraphQLEnum } from '../graphql/index';
type ReactionContent = GraphQLEnum<'ReactionContent'>;
export interface ActionMethods {
    openIssueishLinkInNewTab(event: MouseEvent | CommandEvent<HTMLDivElement>): Promise<object>;
    switchToIssueish(owner: string, name: string, number: number): Promise<void>;
    addReaction(content: ReactionContent): Promise<void>;
    removeReaction(content: ReactionContent): Promise<void>;
}
export {};
