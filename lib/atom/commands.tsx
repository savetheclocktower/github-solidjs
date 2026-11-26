import { CommandRegistryListener } from 'atom';
import {
  Accessor,
  createContext,
  createEffect,
  JSX,
  onCleanup,
  useContext
} from 'solid-js';

import { useAtom } from '../atom-environment';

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

const CommandTargetContext =
  createContext<Accessor<CommandTarget | undefined>>();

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
export default function Commands(props: CommandsProps) {
  const target = () => props.target;
  return (
    <CommandTargetContext.Provider value={target}>
      {props.children}
    </CommandTargetContext.Provider>
  );
}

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
export function Command<TTarget extends EventTarget = EventTarget>(
  props: CommandProps<TTarget>
) {
  const target = useContext(CommandTargetContext);
  const { commands } = useAtom();
  if (!target) throw new Error('Command must be a descendant of Commands');

  createEffect(() => {
    const t = target();
    if (!t) return;
    const sub = commands.add(
      t,
      props.command,
      // The target comes from the parent `Commands` via context. A context
      // can't be generic per use site, so its value is typed as the widest
      // possible target: any `Node` or a selector string.
      //
      // We therefore trust the caller's `TTarget` to describe the element the
      // command will actually be dispatched on. Avoiding the cast would mean
      // passing `target` to `<Command>` directly.
      props.callback as CommandRegistryListener<EventTarget>
    );
    onCleanup(() => sub.dispose());
  });

  return null;
}
