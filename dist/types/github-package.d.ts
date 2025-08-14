export default class GithubPackage {
    constructor({ workspace, project, commands, notificationManager, tooltips, styles, grammars, keymaps, config, deserializers, confirm, getLoadSettings, currentWindow, configDirPath, renderFn, loginModel }: {
        workspace: any;
        project: any;
        commands: any;
        notificationManager: any;
        tooltips: any;
        styles: any;
        grammars: any;
        keymaps: any;
        config: any;
        deserializers: any;
        confirm: any;
        getLoadSettings: any;
        currentWindow: any;
        configDirPath: any;
        renderFn: any;
        loginModel: any;
    });
    workspace: any;
    project: any;
    commands: any;
    deserializers: any;
    notificationManager: any;
    tooltips: any;
    config: any;
    styles: any;
    grammars: any;
    keymaps: any;
    configPath: any;
    currentWindow: any;
    styleCalculator: any;
    confirm: any;
    startOpen: boolean;
    activated: boolean;
    pipelineManager: any;
    activeContextQueue: any;
    guessedContext: any;
    activeContext: any;
    lockedContext: any;
    workdirCache: any;
    contextPool: any;
    switchboard: any;
    renderDisposable: any;
    loginModel: any;
    renderFn: any;
    subscriptions: any;
    setupYardstick(): void;
    activate(state?: {}): Promise<void>;
    startRevealed: boolean;
    handleActivePaneItemChange: () => void;
    handleProjectPathsChange: () => Promise<void>;
    serialize(): {
        activeRepositoryPath: any;
        contextLocked: boolean;
        newProject: boolean;
    };
    rerender(callback: any): void;
    element: HTMLDivElement;
    deactivate(): Promise<void>;
    consumeStatusBar(statusBar: any): void;
    statusBar: any;
    consumeReporter(reporter: any): void;
    createGitTimingsView(): any;
    createIssueishPaneItemStub({ uri, selectedTab }: {
        uri: any;
        selectedTab: any;
    }): any;
    createDockItemStub({ uri }: {
        uri: any;
    }): any;
    createGitStub(uri: any): any;
    createGitHubStub(uri: any): any;
    createFilePatchControllerStub({ uri }?: {}): any;
    createCommitPreviewStub({ uri }: {
        uri: any;
    }): any;
    createCommitDetailStub({ uri }: {
        uri: any;
    }): any;
    createReviewsStub({ uri }: {
        uri: any;
    }): any;
    destroyGitTabItem(): void;
    gitTabStubItem: any;
    destroyGithubTabItem(): void;
    githubTabStubItem: any;
    initialize: (projectPath: any) => Promise<void>;
    clone: (remoteUrl: any, projectPath: any, sourceRemoteName?: string) => Promise<void>;
    getRepositoryForWorkdir(projectPath: any): any;
    getActiveWorkdir(): any;
    getActiveRepository(): any;
    getActiveResolutionProgress(): any;
    getContextPool(): any;
    getSwitchboard(): any;
    /**
     * Enqueue a request to modify the active context.
     *
     * options:
     *   usePath - Path of the context to use as the next context, if it is present in the pool.
     *   lock - True or false to lock the ultimately chosen context. Omit to preserve the current lock state.
     *
     * This method returns a Promise that resolves when the requested context update has completed. Note that it's
     * *possible* for the active context after resolution to differ from a requested `usePath`, if the workdir
     * containing `usePath` is no longer a viable option, such as if it belongs to a project that is no longer present.
     */
    scheduleActiveContextUpdate(options?: {}): Promise<void>;
    /**
     * Derive the git working directory context that should be used for the package's git operations based on the current
     * state of the Atom workspace. In priority, this prefers:
     *
     * - When activating: the working directory that was active when the package was last serialized, if it still a viable
     *   option. (usePath)
     * - The working directory chosen by the user from the context tile on the git or GitHub tabs. (usePath)
     * - The working directory containing the path of the active pane item.
     * - A git working directory corresponding to "first" project, if any projects are open.
     * - The current context, unchanged, which may be a `NullWorkdirContext`.
     *
     * First updates the pool of resident contexts to match all git working directories that correspond to open
     * projects and pane items.
     */
    getNextContext(usePath?: any): Promise<any>;
    /**
     * Modify the active context and re-render the React tree. This should only be done as part of the
     * context update queue; use scheduleActiveContextUpdate() to do this.
     *
     * nextActiveContext - The WorkdirContext to make active next, as derived from the current workspace
     *   state by getNextContext(). This may be absent or undetermined.
     * lock - If true, also set this context as the "locked" one and engage the context lock if it isn't
     *   already. If false, clear any existing context lock. If null or undefined, leave the lock in its
     *   existing state.
     */
    setActiveContext(nextActiveContext: any, lock: any): void;
    /**
     * Derive the next active context with getNextContext(), then enact the context change with setActiveContext().
     *
     * options:
     *   usePath - Path of the context to use as the next context, if it is present in the pool.
     *   lock - True or false to lock the ultimately chosen context. Omit to preserve the current lock state.
     */
    updateActiveContext(options: any): Promise<void>;
    refreshAtomGitRepository(workdir: any): Promise<void>;
}
