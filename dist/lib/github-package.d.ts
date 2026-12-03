import { CommandRegistry, CompositeDisposable, Config, DeserializerManager, GrammarRegistry, KeymapManager, NotificationManager, Project, StyleManager, TooltipManager, Workspace } from 'atom';
import { StatusBar } from 'atom/status-bar';
import { Emitter } from 'event-kit';
import ActionPipelineManager from './action-pipeline';
import { AppApi } from './app';
import AsyncQueue from './async-queue';
import { EMPTY_FUNCTION } from './helpers';
import ChangedFileItem from './items/changed-file-item';
import CommitPreviewItem from './items/commit-preview-item';
import GitTabItem from './items/git-tab-item';
import GithubTabItem from './items/github-tab-item';
import IssueishDetailItem, { SubTab } from './items/issueish-detail-item';
import ReviewsItem from './items/reviews-item';
import GithubLoginModel from './models/github-login-model';
import StyleCalculator from './models/style-calculator';
import WorkdirCache from './models/workdir-cache';
import WorkdirContext from './models/workdir-context';
import WorkdirContextPool from './models/workdir-context-pool';
import Switchboard from './switchboard';
export declare class PackageDelegate {
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    activated: boolean;
    savedState: Record<string, unknown> | null;
    /** The mounted app, if any. */
    app: AppApi | null;
    /** Called by the app as it mounts (with its API) and unmounts (`null`). */
    didMountApp(app: AppApi | null): void;
    destroy(): void;
    /**
     * Register a callback to be notified when this package starts to activate.
     *
     * The callback receives the package's serialized state, if any.
     */
    onWillActivate(callback: (savedState: Record<string, unknown> | null) => unknown | Promise<unknown>): import("event-kit").Disposable;
    /**
     * Register a callback to be notified when this package starts to deactivate.
     *
     * This immediately precedes the calling of {@link GithubPackage#destroy}.
     */
    onWillDeactivate(callback: () => unknown): import("event-kit").Disposable;
    /**
     * Register a callback to be notified when this package is matched up with a
     * `status-bar` provider.
     *
     * The callback receives the provider's {@link StatusBar} implementation.
     */
    onWillConsumeStatusBar(callback: (statusBar: StatusBar) => unknown): import("event-kit").Disposable;
    /** Emitted at the beginning of this package's activation phase. */
    willActivate(state: Record<string, unknown> | null): void;
    /** Emitted at the beginning of this package's deactivation phase. */
    willDeactivate(): void;
    /**
     * Emitted when this package is matched up with a `status-bar` provider.
     */
    willConsumeStatusBar(statusBar: StatusBar): void;
    /**
     * Register a callback to be notified when the app updates its serialization
     * state.
     */
    onDidSetSerialization(callback: (serialized: Record<string, unknown> | null) => unknown): import("event-kit").Disposable;
    /** Emitted when this package updates its serialization state. */
    didSetSerialization(serialized: Record<string, unknown> | null): void;
    /**
     * Register a callback to be notified when a pane item was created via
     * deserialization.
     */
    onDidDeserializeItem(callback: () => unknown): import("event-kit").Disposable;
    /** Emitted when this package deserializes a new stub item. */
    didDeserializeItem(): void;
}
type GithubPackageConstructorOptions = {
    commands: CommandRegistry;
    config: Config;
    deserializers: DeserializerManager;
    grammars: GrammarRegistry;
    keymaps: KeymapManager;
    notifications: NotificationManager;
    project: Project;
    styles: StyleManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    confirm: any;
    getLoadSettings: typeof atom.getLoadSettings;
    currentWindow: ReturnType<typeof atom.getCurrentWindow>;
    configDirPath: string;
    loginModel?: GithubLoginModel;
};
export default class GithubPackage {
    commands: CommandRegistry;
    config: Config;
    deserializers: DeserializerManager;
    grammars: GrammarRegistry;
    keymaps: KeymapManager;
    notifications: NotificationManager;
    project: Project;
    styles: StyleManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    confirm: typeof atom.confirm;
    getLoadSettings: typeof atom.getLoadSettings;
    currentWindow: ReturnType<typeof atom.getCurrentWindow>;
    configDirPath: string;
    loginModel?: GithubLoginModel;
    delegate: PackageDelegate;
    activeContextQueue: AsyncQueue;
    workdirCache: WorkdirCache;
    switchboard: Switchboard;
    subscriptions: CompositeDisposable;
    configPath: string;
    styleCalculator: StyleCalculator;
    pipelineManager: ActionPipelineManager;
    guessedContext: WorkdirContext | null;
    activeContext: WorkdirContext;
    lockedContext: WorkdirContext | null;
    contextPool: WorkdirContextPool;
    element?: HTMLDivElement;
    statusBar?: StatusBar;
    gitTabItem?: GitTabItem | null;
    githubTabItem?: GithubTabItem | null;
    /** Whether to start with the Git and GitHub pane items already open. */
    startOpen: boolean;
    activated: boolean;
    rendered: boolean;
    /** The serialization state of the package. */
    serialized: Record<string, unknown> | null;
    constructor({ workspace, project, commands, notifications, tooltips, styles, grammars, keymaps, config, deserializers, confirm, getLoadSettings, currentWindow, configDirPath, loginModel }: GithubPackageConstructorOptions);
    activate(state?: {}): Promise<void>;
    getActiveContext(): WorkdirContext | null;
    getActiveRepository(): import("./models/repository").default | null;
    getActiveWorkdir(): string | null;
    getActiveResolutionProgress(): import("./models/conflicts/resolution-progress").default | null;
    getContextPool(): WorkdirContextPool | null;
    getApp(): AppApi | null;
    serialize(): Record<string, unknown> | null;
    render(): void;
    rerender(callback?: typeof EMPTY_FUNCTION): void;
    deactivate(): Promise<void>;
    /** Service consumer method. */
    consumeStatusBar(statusBar: StatusBar): void;
    /**
     * Deserializer for both dock items (see `deserializers` in `package.json`).
     *
     * Runs at startup, before the package activates. Returns a real item; once
     * `RootController` mounts, its `PaneItemHost` adopts the item and renders
     * its view.
     *
     * Other pane items don't serialize, so they need no deserializers.
     */
    createDockItemStub({ uri }: {
        uri: string;
    }): GitTabItem | GithubTabItem;
    createPaneItem({ uri, selectedTab }: {
        uri: string;
        selectedTab?: SubTab;
    }): IssueishDetailItem | ReviewsItem | (ChangedFileItem & {
        wasRestored: boolean;
    }) | (CommitPreviewItem & {
        wasRestored: boolean;
    }) | undefined;
    destroyGitTabItem(): void;
    destroyGithubTabItem(): void;
}
export {};
