'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button class="github-Message-button btn btn-primary">Try Again`),
  _tmpl$2 = /*#__PURE__*/web.template(`<button class="github-Message-button btn btn-logout">Logout`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-Message><div class=github-Message-wrapper><h1 class=github-Message-title></h1><div class=github-Message-action>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<pre class=github-Message-description>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<p class=github-Message-description>`);
function ErrorView(rawProps) {
  const props = solid.mergeProps({
    title: 'Error',
    descriptions: ['An unknown error occurred'],
    preformatted: false
  }, rawProps);
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling;
    web.insert(_el$3, () => props.title);
    web.insert(_el$2, solid.createComponent(solid.For, {
      get each() {
        return props.descriptions;
      },
      children: description => [solid.createComponent(solid.Show, {
        get when() {
          return props.preformatted;
        },
        get children() {
          var _el$7 = _tmpl$4();
          web.insert(_el$7, description);
          return _el$7;
        }
      }), solid.createComponent(solid.Show, {
        get when() {
          return !props.preformatted;
        },
        get children() {
          var _el$8 = _tmpl$5();
          web.insert(_el$8, description);
          return _el$8;
        }
      })]
    }), _el$4);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return props.retry;
      },
      get children() {
        var _el$5 = _tmpl$();
        web.addEventListener(_el$5, "click", props.retry, true);
        return _el$5;
      }
    }), null);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return props.logout;
      },
      get children() {
        var _el$6 = _tmpl$2();
        web.addEventListener(_el$6, "click", props.logout, true);
        return _el$6;
      }
    }), null);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = ErrorView;
