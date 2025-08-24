import { CommandRegistry, Config, DeserializerManager, GrammarRegistry, KeymapManager, NotificationManager, Project, StyleManager, TooltipManager, Workspace } from 'atom';
import { PackageDelegate } from './github-package';
import GitHubLoginModel from './models/github-login-model';
interface AppProps {
    commands: CommandRegistry;
    config: Config;
    deserializers: DeserializerManager;
    grammars: GrammarRegistry;
    keymaps: KeymapManager;
    notificationManager: NotificationManager;
    project: Project;
    styles: StyleManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    configDirPath: ReturnType<typeof atom.getConfigDirPath>;
    confirm: typeof atom.confirm;
    currentWindow: ReturnType<typeof atom.getCurrentWindow>;
    getLoadSettings: typeof atom.getLoadSettings;
    loginModel?: GitHubLoginModel;
    delegate: PackageDelegate;
}
export default function App(props: AppProps): import("solid-js").JSX.Element;
export {};
