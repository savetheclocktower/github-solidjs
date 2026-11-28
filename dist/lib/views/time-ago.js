'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var moment = require('../../moment.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');

moment.moment.defineLocale('en-shortdiff', {
  parentLocale: 'en',
  relativeTime: {
    future: 'in %s',
    past: '%s ago',
    s: 'Now',
    ss: '<1m',
    m: '1m',
    mm: '%dm',
    h: '1h',
    hh: '%dh',
    d: '1d',
    dd: '%dd',
    M: '1M',
    MM: '%dM',
    y: '1y',
    yy: '%dy'
  }
});
moment.moment.locale('en');
function getTimeDisplay(time, now, style) {
  let m = moment.moment(time);
  if (style === 'short') {
    m.locale('en-shortdiff');
    return m.from(now, true);
  } else {
    let diff = m.diff(now, 'months', true);
    if (Math.abs(diff) <= 1) {
      m.locale('en');
      return m.from(now);
    } else {
      let format = m.format('MMM Do, YYYY');
      return `on ${format}`;
    }
  }
}
function TimeAgo(rawProps) {
  let props = solid.mergeProps({
    type: 'span',
    displayStyle: 'long'
  }, rawProps);
  let [key, setKey] = solid.createSignal(0);
  let timer;
  // Force it to re-compute the time every minute.
  solid.onMount(() => {
    timer = setInterval(() => {
      setKey(prev => prev + 1);
    }, 60000);
  });
  solid.onCleanup(() => clearInterval(timer));
  let display = () => {
    key(); // Recompute when the timer ticks.
    return getTimeDisplay(props.time, moment.moment(), props.displayStyle);
  };
  let classNames = () => index.cx('timeago', props.class);
  return solid.createComponent(web.Dynamic, {
    get component() {
      return props.type;
    },
    get title() {
      return props.title;
    },
    get ["class"]() {
      return classNames();
    },
    children: display
  });
}

module.exports = TimeAgo;
