'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_views_errorView = require('./error-view.js');
var lib_views_githubLoginView = require('./github-login-view.js');
require('../../worker-manager.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
require('../shared/keytar-strategy.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>The API endpoint returned a unauthorized error. Please try to re-authenticate with the endpoint.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-GithubLoginView-Container>`);
function isErrorWithMessage(item) {
  if (typeof item !== 'object' || item == null) return false;
  return typeof item.message === 'string';
}
class QueryError extends Error {
  static is(error) {
    return error instanceof QueryError;
  }
  constructor(message, errors) {
    super(message);
    this.name = 'QueryError';
    this.errors = errors;
  }
  addErrors(...errors) {
    this.errors ?? (this.errors = []);
    return this.errors.push(...errors);
  }
}
class UnknownQueryError extends QueryError {
  constructor(error) {
    let message = isErrorWithMessage(error) ? error.message : typeof error === 'string' ? error : 'Unknown error';
    super(message);
    this.name = 'UnknownQueryError';
    this.errors = [];
    if (isErrorWithMessage(error)) {
      this.addErrors(error);
    }
  }
}
function QueryErrorView(props) {
  let [errorViewProps] = solid.splitProps(props, ['retry', 'logout']);
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return props.error.response;
        },
        get children() {
          return solid.createComponent(solid.Switch, {
            get children() {
              return [solid.createComponent(solid.Match, {
                get when() {
                  return props.error.response?.status === 401;
                },
                get children() {
                  var _el$ = _tmpl$2();
                  web.insert(_el$, solid.createComponent(lib_views_githubLoginView, {
                    get onLogin() {
                      return props.login;
                    },
                    get children() {
                      return _tmpl$();
                    }
                  }));
                  return _el$;
                }
              }), solid.createComponent(solid.Match, {
                when: true,
                get children() {
                  return solid.createComponent(lib_views_errorView, solid.mergeProps({
                    get title() {
                      return `Received an error response: ${props.error.response.status}`;
                    },
                    get descriptions() {
                      return [props.error.responseText ?? ''];
                    },
                    preformatted: true
                  }, errorViewProps));
                }
              })];
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return props.error.errors;
        },
        get children() {
          return solid.createComponent(lib_views_errorView, solid.mergeProps({
            title: "Query errors reported",
            get descriptions() {
              return props.error.errors.map(e => e.message);
            }
          }, errorViewProps));
        }
      }), solid.createComponent(solid.Match, {
        when: true,
        get children() {
          return solid.createComponent(lib_views_errorView, solid.mergeProps({
            get title() {
              return props.error.message;
            },
            get descriptions() {
              return [props.error.stack ?? ''];
            },
            preformatted: true
          }, errorViewProps));
        }
      })];
    }
  });
}

exports.QueryError = QueryError;
exports.UnknownQueryError = UnknownQueryError;
exports.default = QueryErrorView;
