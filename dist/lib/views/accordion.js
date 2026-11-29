'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<ul class=github-Accordion-list>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li class=github-Accordion-listItem>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<details class=github-Accordion><summary class=github-Accordion-header></summary><main class=github-Accordion-content>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<span class=github-Accordion--leftTitle>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<span class=github-Accordion--rightTitle>`);
const FUNC_NULL = () => null;
function Accordion(rawProps) {
  const props = solid.mergeProps({
    loadingComponent: FUNC_NULL,
    emptyComponent: FUNC_NULL,
    moreComponent: FUNC_NULL,
    reviewsButton: FUNC_NULL,
    onClickItem: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  let [expanded, setExpanded] = solid.createSignal(true);
  let content = () => {
    if (props.isLoading) {
      return solid.createComponent(web.Dynamic, {
        get component() {
          return props.loadingComponent;
        }
      });
    } else if (props.results.length === 0) {
      return solid.createComponent(web.Dynamic, {
        get component() {
          return props.emptyComponent;
        }
      });
    } else if (!expanded()) {
      return null;
    }
    return [(() => {
      var _el$ = _tmpl$();
      web.insert(_el$, solid.createComponent(solid.For, {
        get each() {
          return props.results;
        },
        children: item => (() => {
          var _el$2 = _tmpl$2();
          _el$2.addEventListener("click", e => props.onClickItem(item, e));
          web.insert(_el$2, () => props.children(item));
          return _el$2;
        })()
      }));
      return _el$;
    })(), solid.createComponent(solid.Show, {
      get when() {
        return props.results.length < props.total;
      },
      get children() {
        return solid.createComponent(web.Dynamic, {
          get component() {
            return props.moreComponent;
          }
        });
      }
    })];
  };
  const toggle = event => {
    event.preventDefault();
    setExpanded(expanded => !expanded);
  };
  let [headerProps] = solid.splitProps(props, ['leftTitle', 'rightTitle', 'reviewsButton']);
  return (() => {
    var _el$3 = _tmpl$3(),
      _el$4 = _el$3.firstChild,
      _el$5 = _el$4.nextSibling;
    _el$4.addEventListener("click", toggle);
    web.insert(_el$4, solid.createComponent(Header, headerProps));
    web.insert(_el$5, content);
    solid.createRenderEffect(() => _el$3.open = expanded());
    return _el$3;
  })();
}
function Header(props) {
  return [(() => {
    var _el$6 = _tmpl$4();
    web.insert(_el$6, () => props.leftTitle);
    return _el$6;
  })(), solid.createComponent(solid.Show, {
    get when() {
      return !!props.rightTitle;
    },
    get children() {
      var _el$7 = _tmpl$5();
      web.insert(_el$7, () => props.rightTitle);
      return _el$7;
    }
  }), solid.createComponent(web.Dynamic, {
    get component() {
      return props.reviewsButton;
    }
  })];
}

module.exports = Accordion;
