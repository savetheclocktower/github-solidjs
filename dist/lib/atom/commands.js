'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');

const CommandTargetContext = solid.createContext();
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
    const sub = commands.add(t, props.command, props.callback);
    solid.onCleanup(() => sub.dispose());
  });
  return null;
}

exports.Command = Command;
exports.default = Commands;
