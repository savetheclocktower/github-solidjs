'use strict';

var solid = require('../../solid.js');
var lib_views_donutChart = require('./donut-chart.js');
require('../../web.js');

const STATUSES = ['pending', 'failure', 'success'];
function StatusDonutChart(props) {
  let [_, rest] = solid.splitProps(props, ['pending', 'failure', 'success']);
  let slices = STATUSES.reduce((acc, type) => {
    let count = props[type] ?? 0;
    if (count > 0) {
      acc.push({
        type,
        class: type,
        count
      });
    }
    return acc;
  }, []);
  return solid.createComponent(lib_views_donutChart, solid.mergeProps(rest, {
    slices: slices
  }));
}

module.exports = StatusDonutChart;
