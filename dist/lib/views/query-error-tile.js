'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_views_queryErrorView = require('./query-error-view.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom-environment.js');
require('./error-view.js');
require('./github-login-view.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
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
require('../shared/keytar-strategy.js');
require('child_process');
require('./offline-view.js');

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
  const queryError = () => lib_views_queryErrorView.QueryError.is(props.error) ? props.error : null;
  return (() => {
    var _el$2 = _tmpl$2(),
      _el$3 = _el$2.firstChild;
    web.insert(_el$3, solid.createComponent(solid.Switch, {
      get children() {
        return [solid.createComponent(solid.Match, {
          get when() {
            return (queryError()?.graphQLErrors.length ?? 0) > 0;
          },
          get children() {
            return solid.createComponent(solid.For, {
              get each() {
                return queryError().graphQLErrors;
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
            return queryError()?.isOffline;
          },
          get children() {
            return solid.createComponent(QueryErrorMessage, {
              body: "Offline",
              icon: "alignment-unalign"
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return web.memo(() => queryError()?.status !== undefined)() && queryError()?.networkError;
          },
          get children() {
            return solid.createComponent(QueryErrorMessage, {
              get body() {
                return queryError().networkError.message;
              },
              icon: "alert"
            });
          }
        }), solid.createComponent(solid.Match, {
          when: true,
          get children() {
            return solid.createComponent(QueryErrorMessage, {
              get body() {
                return String(props.error);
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
