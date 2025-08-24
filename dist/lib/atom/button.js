'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web-A_fTijwr.js');
var index = require('../../index-Br9Te2i6.js');
var solid = require('../../solid-z-Hc6QoT.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button type=button>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div>`);
const EXTRA_BUTTON_PROPS = ['class', 'icon', 'children', 'size'];
/**
 * Construct a button.
 */
function Button(rawProps) {
  let props = solid.mergeProps({
    icon: null,
    size: 'md'
  }, rawProps);
  let [_, buttonProps] = solid.splitProps(props, EXTRA_BUTTON_PROPS);
  let classNames = () => index.classnames('btn', props.class, {
    'icon': !!props.icon,
    [`icon-${props.icon}`]: !!props.icon,
    [`btn-${props.size}`]: !!props.size && props.size !== 'md'
  });
  return (() => {
    var _el$ = _tmpl$();
    web.spread(_el$, solid.mergeProps({
      get ["class"]() {
        return classNames();
      }
    }, buttonProps), false, true);
    web.insert(_el$, () => props.children);
    return _el$;
  })();
}
/**
 * Construct a button group.
 */
function ButtonGroup(props) {
  let classNames = () => index.classnames('btn-group', {
    [`btn-group-${props.size}`]: !!props.size && props.size !== 'md'
  });
  let [_, divProps] = solid.splitProps(props, ['children', 'class', 'size']);
  return (() => {
    var _el$2 = _tmpl$2();
    web.spread(_el$2, solid.mergeProps({
      get ["class"]() {
        return classNames();
      }
    }, divProps), false, true);
    web.insert(_el$2, () => props.children);
    return _el$2;
  })();
}

exports.ButtonGroup = ButtonGroup;
exports.default = Button;
