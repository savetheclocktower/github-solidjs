'use strict';

var atom = require('atom');

/**
 * Updates a stylesheet based on configuration. Can regenerate a given block of
 * CSS whenever certain configuration keys change.
 */
class StyleCalculator {
  constructor(styles, config) {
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
  startWatching(sourcePath, configsToWatch, getStylesheetFn) {
    let subscriptions = new atom.CompositeDisposable();
    const updateStyles = () => this.updateStyles(sourcePath, getStylesheetFn);
    for (let configToWatch of configsToWatch) {
      subscriptions.add(this.config.onDidChange(configToWatch, updateStyles));
    }
    updateStyles();
    return subscriptions;
  }
  updateStyles(sourcePath, getStylesheetFn) {
    let stylesheet = getStylesheetFn(this.config);
    // @ts-ignore Update @pulsar-edit/types
    this.styles.addStyleSheet(stylesheet, {
      sourcePath,
      priority: 0
    });
  }
}

module.exports = StyleCalculator;
