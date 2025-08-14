import { CompositeDisposable } from 'atom';

export default class StyleCalculator {
  constructor(styles, config) {
    this.updateStyles = this.updateStyles.bind(this);

    this.styles = styles;
    this.config = config;
  }

  startWatching (sourcePath, configsToWatch, getStylesheetFn) {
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

  updateStyles (sourcePath, getStylesheetFn) {
    let stylesheet = getStylesheetFn(this.config);
    this.styles.addStyleSheet(stylesheet, { sourcePath, priority: 0 });
  }
}
