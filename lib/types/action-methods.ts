import { ReactionContent } from '@octokit/graphql-schema';
import { CommandEvent } from 'atom';

export interface ActionMethods {
  openIssueishLinkInNewTab(
    event: MouseEvent | CommandEvent<HTMLDivElement>
  ): Promise<object>;
  switchToIssueish(owner: string, name: string, number: number): Promise<void>;
  addReaction(content: ReactionContent): Promise<void>;
  removeReaction(content: ReactionContent): Promise<void>;
}
