import type {
  Clipboard, CommandRegistry, Config, DeserializerManager, GrammarRegistry,
  KeymapManager, NotificationManager, Project, StyleManager, TooltipManager,
  Workspace
} from 'atom';
import { createContext, JSX, untrack, useContext } from 'solid-js';


/**
 * The parts of `AtomEnvironment` that components use. This is a subset of the
 * full API; add things as needed.
 *
 * It has the same shape as `atom`, so production code passes the global,
 * whereas tests pass `global.buildAtomEnvironment()`.
 */
export interface AtomServices {
  workspace: Workspace;
  commands: CommandRegistry;
  config: Config;
  tooltips: TooltipManager;
  notifications: NotificationManager;
  project: Project;
  keymaps: KeymapManager;
  grammars: GrammarRegistry;
  styles: StyleManager;
  deserializers: DeserializerManager;
  clipboard: Clipboard;
  confirm: typeof atom.confirm;
  getCurrentWindow: typeof atom.getCurrentWindow;
}

const AtomServicesContext = createContext<AtomServices>();

export function AtomServicesProvider(props: {
  services: AtomServices;
  children: JSX.Element;
}) {
  const services = untrack(() => props.services);
  return (
    <AtomServicesContext.Provider value={services}>
      {props.children}
    </AtomServicesContext.Provider>
  );
}

export function useAtom(): AtomServices {
  const services = useContext(AtomServicesContext);
  if (!services) throw new Error('useAtom() called outside <AtomServicesProvider>');
  return services;
}
