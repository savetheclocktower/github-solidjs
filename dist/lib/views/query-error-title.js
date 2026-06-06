'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p class=github-QueryErrorTile-message>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-QueryErrorTile><div class=github-QueryErrorTile-messages>`);
function QueryErrorMessage(props) {
  return (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return props.icon;
      }
    }), null);
    web.insert(_el$, () => props.body, null);
    return _el$;
  })();
}
function QueryErrorTile(props) {
  solid.onMount(() => {
    console.error('Error encountered in subquery', props.error);
  });
  return (() => {
    var _el$2 = _tmpl$2(),
      _el$3 = _el$2.firstChild;
    web.insert(_el$3, solid.createComponent(solid.Switch, {
      get children() {
        return [solid.createComponent(solid.Match, {
          get when() {
            return !!props.error.errors;
          },
          get children() {
            return solid.createComponent(solid.For, {
              get each() {
                return props.error.errors;
              },
              children: error => solid.createComponent(QueryErrorMessage, {
                get body() {
                  return error.message;
                },
                icon: "alert"
              })
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return !!props.error.response && !!props.error.responseText;
          },
          get children() {
            return solid.createComponent(QueryErrorMessage, {
              get body() {
                return props.error.responseText;
              },
              icon: "alert"
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return !!props.error.network;
          },
          get children() {
            return solid.createComponent(QueryErrorMessage, {
              body: "Offline",
              icon: "alignment-unalign"
            });
          }
        }), solid.createComponent(solid.Match, {
          when: true,
          get children() {
            return solid.createComponent(QueryErrorMessage, {
              get body() {
                return props.error.toString();
              },
              icon: "alert"
            });
          }
        })];
      }
    }));
    return _el$2;
  })();
}

module.exports = QueryErrorTile;
