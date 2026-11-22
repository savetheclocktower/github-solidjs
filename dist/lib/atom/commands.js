'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var solid = require('../../solid.js');

const CommandsContext = solid.createContext({});
const CONTEXT_PROPS = ['registry', 'target'];
function Commands(props) {
  let [commandProps] = solid.splitProps(props, CONTEXT_PROPS);
  return solid.createComponent(CommandsContext.Provider, {
    value: commandProps,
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
  const inheritedProps = solid.useContext(CommandsContext);
  solid.createEffect(() => {
    const {
      registry,
      target
    } = inheritedProps;
    if (!registry || !target) return;
    const sub = registry.add(target, props.command, props.callback);
    solid.onCleanup(() => sub.dispose());
  });
  return null;
}

exports.Command = Command;
exports.default = Commands;
