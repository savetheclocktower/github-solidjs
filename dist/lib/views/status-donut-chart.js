'use strict';

var solid = require('../../solid.js');
var lib_views_donutChart = require('./donut-chart.js');
require('../../web.js');

const STATUSES = ['pending', 'failure', 'success'];
function StatusDonutChart(props) {
  let [_, rest] = solid.splitProps(props, ['pending', 'failure', 'success']);
  let slices = () => {
    let result = [];
    for (let type of STATUSES) {
      let count = props[type] ?? 0;
      if (count > 0) result.push({
        type,
        class: type,
        count
      });
    }
    return result;
  };
  return solid.createComponent(lib_views_donutChart, solid.mergeProps(rest, {
    get slices() {
      return slices();
    }
  }));
}

module.exports = StatusDonutChart;
