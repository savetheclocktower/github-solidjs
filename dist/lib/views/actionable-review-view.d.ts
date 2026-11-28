import { JSX } from 'solid-js';
import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import { RCAReviewComment } from '../accumulators/review-threads-accumulator';
/** Makes the "…" actions menu. */
export interface ActionsMenuFactory {
    createMenu(): Electron.Menu;
    createMenuItem(options: Electron.MenuItemConstructorOptions): Electron.MenuItem;
}
/**
 * Where review views get their actions menus: Electron's, unless something
 * above provides another (specs do, to see and use the menu). A view's own
 * `createMenu`/`createMenuItem` props take precedence.
 */
export declare const ActionsMenuContext: import("solid-js").Context<ActionsMenuFactory>;
export type ShowActionsMenuCallback<T extends {
    author?: unknown;
} = {
    author?: unknown;
} & unknown> = (event: MouseEvent, content: T, author: T['author']) => void;
interface ActionableReviewViewProps {
    originalContent: RSAPullRequestReview | RCAReviewComment;
    isPosting?: boolean;
    contentUpdater(id: string | number, text: string): unknown;
    contentDeleter?(commentId: string): Promise<void>;
    createMenu?(): Electron.Menu;
    createMenuItem?(options: Electron.MenuItemConstructorOptions): Electron.MenuItem;
    render(showActionsMenu: ShowActionsMenuCallback<RCAReviewComment | RSAPullRequestReview>): JSX.Element;
}
export default function ActionableReviewView(rawProps: ActionableReviewViewProps): JSX.Element;
export {};
