import { CompositeDisposable, Config, StyleManager } from 'atom';

/**
 * Updates a stylesheet based on configuration. Can regenerate a given block of
 * CSS whenever certain configuration keys change.
 */
export default class StyleCalculator {
  config: Config;
  styles: StyleManager;

  constructor(styles: StyleManager, config: Config) {
    this.updateStyles = this.updateStyles.bind(this);

    this.styles = styles;
    this.config = config;
  }

  /**
   * Start watching for configuration changes.
   *
   * Returns a {@link CompositeDisposable}; dispose of it when you want to stop
   * watching for configuration changes.
   */
  startWatching (
    sourcePath: string,
    configsToWatch: string[],
    getStylesheetFn: (config: Config) => string
  ) {
    let subscriptions = new CompositeDisposable();
    const updateStyles = () => this.updateStyles(sourcePath, getStylesheetFn);

    for (let configToWatch of configsToWatch) {
      subscriptions.add(
        this.config.onDidChange(configToWatch, updateStyles)
      );
    }
    updateStyles();
    return subscriptions;
  }

  updateStyles (
    sourcePath: string,
    getStylesheetFn: (config: Config) => string
  ) {
    let stylesheet = getStylesheetFn(this.config);
    // @ts-ignore Update @pulsar-edit/types
    this.styles.addStyleSheet(stylesheet, { sourcePath, priority: 0 });
  }
}
