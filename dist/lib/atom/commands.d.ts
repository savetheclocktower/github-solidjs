import { CommandRegistryListener } from 'atom';
import { JSX } from 'solid-js';
type CommandTarget = string | Node;
interface CommandsProps {
    /**
     * The target within which the commands should have an effect. Can be a
     * specific `HTMLElement` or a string that functions as a CSS selector
     * describing all elements within which the commands should apply.
     */
    target?: CommandTarget;
    /** Any {@link Command} instances you want to add as commands. */
    children: JSX.Element;
}
/**
 * Declare a set of commands.
 *
 * Each individual command should be declared via the `Command` component as a
 * descendant of `Commands`. This component declares a common target for all of
 * its descendant commands. As with `atom.commands.add`, the `target` prop
 * value may be either a CSS selector (in which case the command is attached to
 * any element that matches) or a specific event target such as an HTML
 * element node.
 *
 * As with the {@link Command} component, `Commands` generates no HTML and
 * merely offers a way to register commands declaratively.
 */
export default function Commands(props: CommandsProps): JSX.Element;
type CommandProps<TTarget extends EventTarget = EventTarget> = {
    command: string;
    callback: CommandRegistryListener<TTarget>;
};
/**
 * Define a command by name along with its callback.
 *
 * This command is registered for as long as this component is mounted. When it
 * is unmounted, the command is unregistered. This component generates no HTML;
 * its purpose is to trigger the command registration side effect.
 *
 * The command inherits the command target from the parent {@link Commands}
 * component. It is invalid to place `Command` anywhere where it is not a
 * descendant of `Commands`.
 */
export declare function Command<TTarget extends EventTarget = EventTarget>(props: CommandProps<TTarget>): null;
export {};
