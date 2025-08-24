'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var lib_views_commitDetailView = require('../views/commit-detail-view.js');
require('../../web-A_fTijwr.js');
require('../../index-CtnYcQC_.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../moment-CqgAsJ81.js');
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
