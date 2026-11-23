import type { AtomEnvironment, Clipboard, CommandRegistry, Config, DeserializerManager, GrammarRegistry, KeymapManager, NotificationManager, Project, StyleManager, TooltipManager, Workspace } from 'atom';
import type { BrowserWindow } from 'electron';
import { JSX } from 'solid-js';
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
export declare function AtomServicesProvider(props: {
    environment: AtomEnvironment;
    children: JSX.Element;
}): JSX.Element;
export declare function useAtom(): AtomServices;
