'use strict';

var lib_views_timeAgo = require('../../../lib/views/time-ago.js');
var spec_render = require('../../render.js');
var solid = require('../../../solid.js');
require('../../../web.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../moment.js');
require('../../../index5.js');
require('../../../index3.js');
require('../../../lib/atom-environment.js');

/** What a `TimeAgo` for `time` displays, to compare with a view's. */
function timeAgoText(time) {
  return spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timeAgo, {
    time: time,
    displayStyle: "long"
  })).container.textContent;
}

exports.timeAgoText = timeAgoText;
