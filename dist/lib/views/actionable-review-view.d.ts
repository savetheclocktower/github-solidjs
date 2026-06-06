import { CommandRegistry } from 'atom';
import { JSX } from 'solid-js';
import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import { RCAReviewComment } from '../accumulators/review-threads-accumulator';
import { Confirm } from '../app';
export type ShowActionsMenuCallback<T extends {
    author?: unknown;
} = {
    author?: unknown;
} & unknown> = (event: MouseEvent, content: T, author: T['author']) => void;
interface ActionableReviewViewProps {
    originalContent: any;
    isPosting?: boolean;
    commands: CommandRegistry;
    confirm: Confirm;
    contentUpdater(id: string | number, text: string): unknown;
    createMenu?(): Electron.Menu;
    createMenuItem?(options: Electron.MenuItemConstructorOptions): Electron.MenuItem;
    render(showActionsMenu: ShowActionsMenuCallback<RCAReviewComment | RSAPullRequestReview>): JSX.Element;
}
export default function ActionableReviewView(rawProps: ActionableReviewViewProps): JSX.Element;
export {};
