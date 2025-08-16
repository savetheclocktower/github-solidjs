import {
  createContext,
  createEffect,
  splitProps,
  useContext
} from 'solid-js';
import { Disposable } from 'atom';

// registry: object
// target: string | DOMNode
// children: Command | Command[]

/**
 * @typedef {Parameters<import('atom').CommandRegistry['add']>[0]}
 * CommandTarget
 */

/**
 * @typedef CommandsProps
 * @property {import('atom').CommandRegistry} registry
 * @property {CommandTarget=} target The target within which the
 *   commands should have an effect. Can be a specific `HTMLElement` or a
 *   string that functions as a CSS selector describing all elements within
 *   which the commands should apply.
 * @property {import('solid-js').JSX.Element} children Any {@link Command}
 *   instances you want to add as commands.
 */

/**
 * @typedef CommandsContextValue
 * @property {import('atom').CommandRegistry} registry
 * @property {CommandTarget=} target
 */

/** @type {import('solid-js').Context<CommandsContextValue>} */
const CommandsContext = createContext();

/** @type {Array<keyof CommandsContextValue>} */
const CONTEXT_PROPS = ["registry", "target"];

/**
 * @param {CommandsProps} props
 */
export default function Commands (props) {
  let [commandProps] = splitProps(props, CONTEXT_PROPS);
  return (
    <CommandsContext.Provider value={commandProps}>
      {props.children}
    </CommandsContext.Provider>
  );
}


// command: string
// callback: function

/**
 * @template {EventTarget} [TTarget=EventTarget]
 * @typedef CommandProps
 * @property {TTarget} value
 * @property {string} command The name of a command. Should take the form
 *   `foo:bar-baz-thud`, where `foo` is nearly always the name of a package.
 * @property {import('atom').CommandRegistryListener<TTarget>} callback The
 *   callback to run when the command executes. This can also be any value that
 *   is valid to pass to `atom.commands.add` in the `listener` slot — including
 *   an object with a `didDispatch` function and other options.
 */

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
 *
 * @param {CommandProps} props
 */
export function Command (props) {
  const inheritedProps = useContext(CommandsContext);
  let subCommand = new Disposable();

  createEffect(() => {
    subCommand?.dispose();
    subCommand = inheritedProps.registry.add(
      inheritedProps.target,
      props.command,
      props.callback
    );
  });

  return null;
}
