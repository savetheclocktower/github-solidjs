'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');

var _tmpl$ = /*#__PURE__*/web.template(`<svg>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<svg><circle cx=21 cy=21 r=15.91549430918954 fill=transparent path-length=100 stroke-width=3></svg>`, false, true);
function DonutChart(rawProps) {
  const props = solid.mergeProps({
    baseOffset: 25
  }, rawProps);
  let [_, rest] = solid.splitProps(props, ['slices', 'baseOffset']);
  const calculateArcs = slices => {
    let total = slices.reduce((acc, item) => acc + item.count, 0);
    let lengthSoFar = 0;
    return slices.map(({
      count,
      ...others
    }) => {
      let piece = {
        length: count / total * 100,
        position: lengthSoFar,
        ...others
      };
      lengthSoFar += piece.length;
      return piece;
    });
  };
  let arcs = () => calculateArcs(props.slices);
  return (() => {
    var _el$ = _tmpl$();
    web.spread(_el$, rest, true, true);
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return arcs();
      },
      children: ({
        length,
        position,
        type,
        class: className
      }) => (() => {
        var _el$2 = _tmpl$2();
        web.setAttribute(_el$2, "class", `donut-ring-${type} ${className}`);
        web.setAttribute(_el$2, "stroke-dash-array", `${length} ${100 - length}`);
        solid.createRenderEffect(() => web.setAttribute(_el$2, "stroke-dash-offset", `${100 - position + props.baseOffset}`));
        return _el$2;
      })()
    }));
    return _el$;
  })();
}

module.exports = DonutChart;
