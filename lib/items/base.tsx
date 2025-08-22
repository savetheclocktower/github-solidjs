import { render } from 'solid-js/web';

export default class BaseTabItem {
  options: {
    title: string;
    iconName: string;
    defaultLocation?: string;
  };

  element: HTMLDivElement;

  static DEFAULT_OPTIONS = {
    title: '',
    iconName: ''
  };

  constructor(options = {}) {
    this.element = document.createElement('div');
    this.options = {
      ...BaseTabItem.DEFAULT_OPTIONS,
      ...options
    };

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
