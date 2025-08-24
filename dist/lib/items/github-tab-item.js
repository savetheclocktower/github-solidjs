'use strict';

var lib_containers_githubTabContainer = require('../containers/github-tab-container.js');
var solid = require('../../solid-z-Hc6QoT.js');
require('../../web-A_fTijwr.js');

function GithubTabItemView(props) {
  return solid.createComponent(lib_containers_githubTabContainer, props);
}
//
// class GithubTabItem extends BaseTabItem {
//   static URI_PATTERN = 'atomx-github-solidjs://dock-item/github';
//   static buildURI () {
//     return this.URI_PATTERN;
//   }
//
//   render () {
//     return (
//       <GithubTabItemView
//
//       />
//     )
//   }
// }
const GithubTabItem = {
  URI_PATTERN: 'atomx-github-solidjs://dock-item/github',
  buildURI() {
    return this.URI_PATTERN;
  },
  View: GithubTabItemView
};

module.exports = GithubTabItem;
