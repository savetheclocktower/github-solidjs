'use strict';

var solid = require('../../solid.js');
var lib_views_commitDetailView = require('../views/commit-detail-view.js');
require('../../web.js');
require('../../index5.js');
require('../../_commonjsHelpers.js');
require('../../moment.js');
require('../atom/commands.js');
require('atom');

function CommitDetailController(props) {
  const isCollapsible = () => props.commit.isBodyLong();
  const [open, setOpen] = solid.createSignal(!props.commit.isBodyLong());
  const toggleMessage = () => setOpen(!open);
  return solid.createComponent(lib_views_commitDetailView, solid.mergeProps({
    get messageCollapsible() {
      return isCollapsible();
    },
    get messageOpen() {
      return open();
    },
    toggleMessage: toggleMessage
  }, props));
}

module.exports = CommitDetailController;
