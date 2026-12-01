'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');

var _tmpl$ = /*#__PURE__*/web.template(`<svg><path fill-rule=evenodd d="m 13.4,13 h -1 v -1 h 1 z m 6,-7 h 1 c 0.55,0 1,0.45 1,1 v 7 c 0,0.55 -0.45,1 -1,1 h -10 c -0.55,0 -1,-0.45 -1,-1 V 7 c 0,-0.55 0.45,-1 1,-1 h 1 V 4.085901 C 11.4,2.1862908 9.8780193,2.4095693 8.904902,2.4143325 8.0404588,2.4185637 6.3689542,2.1882296 6.3689542,4.085901 V 7.4918301 L 4.2521568,7.4509801 4.2930068,4.045051 C 4.3176792,1.987953 5.080245,-0.02206145 8.792353,-0.03403364 13.536238,-0.0493335 13.21,3.1688541 13.21,4.085901 V 6 h -0.01 4.41 m 2.79,1 h -9 v 7 h 9 z m -7,1 h -1 v 1 h 1 z m 0,2 h -1 v 1 h 1 z"></svg>`, false, true, false),
  _tmpl$2 = /*#__PURE__*/web.template(`<span>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span><svg xmlns=http://www.w3.org/2000/svg>`);
// For any Octicons that must be rendered as SVGs instead of within an icon
// font.
const SVG = {
  unlock: {
    viewBox: '0 0 24 16',
    element: () => _tmpl$()
  }
};
/**
 * Render an Octicon.
 */
function Octicon(props) {
  let [local, others] = solid.splitProps(props, ['icon', 'class', 'onClick']);
  // `onClick` is attached with `on:click`, not passed in the spread: Solid's
  // runtime delegates spread event handlers to the document regardless of the
  // build's `delegateEvents` setting, so a parent's own click handler would
  // run first and `stopPropagation()` here would come too late.
  const onClick = () => local.onClick;
  const svgContent = () => SVG[local.icon];
  const classNames = () => index.cx('icon', local.class, {
    [`icon-${local.icon ?? ''}`]: !!local.icon
  });
  return solid.createComponent(solid.Show, {
    get when() {
      return svgContent();
    },
    get fallback() {
      return (() => {
        var _el$2 = _tmpl$2();
        web.spread(_el$2, solid.mergeProps(others, {
          get ["class"]() {
            return classNames();
          },
          get ["on:click"]() {
            return onClick();
          }
        }), false, false);
        return _el$2;
      })();
    },
    children: svg => (() => {
      var _el$3 = _tmpl$3(),
        _el$4 = _el$3.firstChild;
      web.spread(_el$3, solid.mergeProps(others, {
        get ["class"]() {
          return classNames();
        },
        get ["on:click"]() {
          return onClick();
        }
      }), false, true);
      web.insert(_el$4, () => svg().element());
      solid.createRenderEffect(() => web.setAttribute(_el$4, "viewBox", svg().viewBox));
      return _el$3;
    })()
  });
}

module.exports = Octicon;
