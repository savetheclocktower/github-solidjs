import {
  createContext,
  createEffect,
  JSX,
  splitProps,
  useContext
} from 'solid-js';
import { CommandRegistry, CommandRegistryListener, Disposable } from 'atom';

// registry: object
// target: string | DOMNode
// children: Command | Command[]

type CommandTarget = string | Node; // Parameters<CommandRegistry['add']>[0];

interface CommandsProps {
  registry: CommandRegistry
  /**
   * The target within which the commands should have an effect. Can be a
   * specific `HTMLElement` or a string that functions as a CSS selector
   * describing all elements within which the commands should apply.
   */
  target?: CommandTarget
  /** Any {@link Command} instances you want to add as commands. */
  children: JSX.Element
}

interface CommandsContextValue {
  registry?: CommandRegistry
  target?: CommandTarget
}

const CommandsContext = createContext<CommandsContextValue>({});

const CONTEXT_PROPS: Array<keyof CommandsContextValue> = ["registry", "target"];

export default function Commands (props: CommandsProps) {
  let [commandProps] = splitProps(props, CONTEXT_PROPS);
  return (
    <CommandsContext.Provider value={commandProps}>
      {props.children}
    </CommandsContext.Provider>
  );
}


type CommandProps<TTarget extends EventTarget = EventTarget> = {
  command: string
  callback: CommandRegistryListener<TTarget>
}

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
export function Command (props: CommandProps) {
  const inheritedProps = useContext(CommandsContext);
  let subCommand = new Disposable();

  createEffect(() => {
    if (!inheritedProps.registry || !inheritedProps.target) return;
    subCommand?.dispose();
    if (typeof inheritedProps.target === 'string') {
      subCommand = inheritedProps.registry.add<string>(
        inheritedProps.target,
        props.command,
        props.callback
      )
    } else {
      subCommand = inheritedProps.registry.add<Node>(
        inheritedProps.target,
        props.command,
        props.callback
      );
    }
  });

  return null;
}
