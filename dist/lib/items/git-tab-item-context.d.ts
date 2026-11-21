import type GitTabItem from './git-tab-item';
/**
 * The {@link GitTabItem} that a component is rendered within, for components
 * that need to report something to it (e.g., the staging view).
 *
 * Lives in its own module so that views can import it without creating an
 * import cycle with `git-tab-item.tsx`.
 */
declare const GitTabItemContext: import("solid-js").Context<GitTabItem | undefined>;
export default GitTabItemContext;
