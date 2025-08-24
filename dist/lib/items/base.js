'use strict';

var web = require('../../web-A_fTijwr.js');
require('../../solid-z-Hc6QoT.js');

class BaseTabItem {
  constructor(options = {}) {
    this.element = document.createElement('div');
    this.options = {
      ...BaseTabItem.DEFAULT_OPTIONS,
      ...options
    };
    this.render();
  }
  getTitle() {
    return this.options.title;
  }
  getIconName() {
    return this.options.iconName;
  }
  getDefaultLocation() {
    return this.options.defaultLocation;
  }
  renderIntoContainer() {
    return web.render(this.render.bind(this), this.element);
  }
  render() {
    return null;
  }
}
BaseTabItem.DEFAULT_OPTIONS = {
  title: '',
  iconName: ''
};

module.exports = BaseTabItem;
