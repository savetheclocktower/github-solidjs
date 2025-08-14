import { render } from 'solid-js/web';

export default class BaseTabItem {
  static DEFAULT_OPTIONS = {
    title: '',
    iconName: ''
  };

  constructor(renderFn, options = BaseTabItem.DEFAULT_OPTIONS) {
    this.renderFn = renderFn;
    this.element = document.createElement('div');
    this.options = options;

    this.render();
  }

  getTitle () {
    return this.options.title;
  }

  getIconName () {
    return this.options.iconName
  }

  getDefaultLocation () {
    return this.options.defaultLocation;
  }

  renderIntoContainer () {
    return render(this.render.bind(this), this.element);
  }

  render () {
    return null;
  }
}
