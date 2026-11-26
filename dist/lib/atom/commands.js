'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');

const CommandTargetContext = solid.createContext();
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
function Commands(props) {
  const target = () => props.target;
  return solid.createComponent(CommandTargetContext.Provider, {
    value: target,
    get children() {
      return props.children;
    }
  });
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
function Command(props) {
  const target = solid.useContext(CommandTargetContext);
  const {
    commands
  } = lib_atomEnvironment.useAtom();
  if (!target) throw new Error('Command must be a descendant of Commands');
  solid.createEffect(() => {
    const t = target();
    if (!t) return;
    const sub = commands.add(t, props.command,
    // The target comes from the parent `Commands` via context. A context
    // can't be generic per use site, so its value is typed as the widest
    // possible target: any `Node` or a selector string.
    //
    // We therefore trust the caller's `TTarget` to describe the element the
    // command will actually be dispatched on. Avoiding the cast would mean
    // passing `target` to `<Command>` directly.
    props.callback);
    solid.onCleanup(() => sub.dispose());
  });
  return null;
}

exports.Command = Command;
exports.default = Commands;
