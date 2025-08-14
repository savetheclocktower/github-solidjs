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
const CommandsContext = createContext();

export default function Commands (props) {
  let [commandProps] = splitProps(props, ["registry", "target"]);
  return (
    <CommandsContext.Provider value={commandProps}>
      {props.children}
    </CommandsContext.Provider>
  )
}


// command: string
// callback: function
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
