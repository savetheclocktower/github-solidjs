import { CompositeDisposable, Config, StyleManager } from 'atom';
/**
 * Updates a stylesheet based on configuration. Can regenerate a given block of
 * CSS whenever certain configuration keys change.
 */
export default class StyleCalculator {
    config: Config;
    styles: StyleManager;
    constructor(styles: StyleManager, config: Config);
    /**
     * Start watching for configuration changes.
     *
     * Returns a {@link CompositeDisposable}; dispose of it when you want to stop
     * watching for configuration changes.
     */
    startWatching(sourcePath: string, configsToWatch: string[], getStylesheetFn: (config: Config) => string): CompositeDisposable;
    updateStyles(sourcePath: string, getStylesheetFn: (config: Config) => string): void;
}
