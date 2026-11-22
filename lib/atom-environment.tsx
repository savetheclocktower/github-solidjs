import type {
  AtomEnvironment,
  Clipboard,
  CommandRegistry,
  Config,
  DeserializerManager,
  GrammarRegistry,
  KeymapManager,
  NotificationManager,
  Project,
  StyleManager,
  TooltipManager,
  Workspace
} from 'atom';
import type { BrowserWindow } from 'electron';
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

  beep: typeof atom.beep;
  confirm: typeof atom.confirm;
  getCurrentWindow(): BrowserWindow;
  getLoadSettings: typeof atom.getLoadSettings;
}

const AtomServicesContext = createContext<AtomServices>();

function atomServices(env: AtomEnvironment): AtomServices {
  return {
    workspace: env.workspace,
    commands: env.commands,
    config: env.config,
    tooltips: env.tooltips,
    notifications: env.notifications,
    project: env.project,
    keymaps: env.keymaps,
    grammars: env.grammars,
    styles: env.styles,
    deserializers: env.deserializers,
    clipboard: env.clipboard,

    beep: env.beep.bind(env),
    confirm: env.confirm.bind(env),
    // @types/atom types this as a stub interface; it's Electron's window.
    getCurrentWindow: env.getCurrentWindow.bind(
      env
    ) as unknown as () => BrowserWindow,
    getLoadSettings: env.getLoadSettings.bind(env)
  };
}

export function AtomServicesProvider(props: {
  environment: AtomEnvironment;
  children: JSX.Element;
}) {
  const atomEnv = untrack(() => props.environment);
  return (
    <AtomServicesContext.Provider value={atomServices(atomEnv)}>
      {props.children}
    </AtomServicesContext.Provider>
  );
}

export function useAtom(): AtomServices {
  const services = useContext(AtomServicesContext);
  if (!services)
    throw new Error('useAtom() called outside <AtomServicesProvider>');
  return services;
}
