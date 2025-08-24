'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../event-kit-C8-2dERA.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('./loading-view.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/commands.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('./observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('./commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');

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
    onClickItem: lib_atom_atomTextEditor.EMPTY_FUNCTION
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
          _el$2.$$click = props.onClickItem;
          _el$2.$$clickData = item;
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
    _el$4.$$click = toggle;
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
web.delegateEvents(["click"]);

module.exports = Accordion;
