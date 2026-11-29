import GithubPackage from '../../lib/github-package';
import GitHubLoginModel from '../../lib/models/github-login-model';
export interface IntegrationOptions {
    /** Fixture repositories to clone and open as project folders. */
    initialRoots?: string[];
    /** Called with the package's config directory before it activates. */
    initConfigDir?(configDirPath: string): Promise<unknown>;
    /** Called before the package is created. */
    initAtomEnv?(): Promise<unknown> | unknown;
    /** Simulated package state from a previous run. */
    state?: Record<string, unknown>;
    /** A config directory to reuse (to simulate a later run). */
    configDirPath?: string;
}
export interface IntegrationContext {
    githubPackage: GithubPackage;
    loginModel: GitHubLoginModel;
    projectDirs: string[];
    configDirPath: string;
    workspaceElement: HTMLElement;
    disposables: Array<{
        dispose(): void;
    }>;
}
export declare function setup(options?: IntegrationOptions): Promise<IntegrationContext>;
export declare function teardown(context: IntegrationContext): Promise<void>;
/** A config file marking that the package has run before. */
export declare const markNotFirstRun: (configDirPath: string) => Promise<void>;
export declare const markFirstRun: (configDirPath: string) => Promise<void>;
