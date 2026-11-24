'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_views_errorView = require('./error-view.js');
var lib_views_githubLoginView = require('./github-login-view.js');
var lib_atom_octicon = require('../atom/octicon.js');
require('../../helpers.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../../index2.js');

var _tmpl$$1 = /*#__PURE__*/web.template(`<div class="github-Offline github-Message"><div class=github-Message-wrapper><h1 class=github-Message-title>Offline</h1><p class=github-Message-description>You don't seem to be connected to the Internet. When you're back online, we'll try again.</p><p class=github-Message-action><button class="github-Message-button btn">Retry`);
/**
 * Shown when a request fails because there's no network connection. Retries
 * automatically when the browser reports that it's back online.
 */
function OfflineView(props) {
  // Call through `props`, so a changed `retry` prop is the one that runs.
  const retry = () => void props.retry();
  solid.onMount(() => window.addEventListener('online', retry));
  solid.onCleanup(() => window.removeEventListener('online', retry));
  return (() => {
    var _el$ = _tmpl$$1(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.nextSibling,
      _el$6 = _el$5.firstChild;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      "class": "github-Offline-logo",
      icon: "alignment-unalign"
    }), _el$3);
    _el$6.$$click = retry;
    return _el$;
  })();
}
web.delegateEvents(["click"]);

var _tmpl$ = /*#__PURE__*/web.template(`<p>The API endpoint returned a unauthorized error. Please try to re-authenticate with the endpoint.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-GithubLoginView-Container>`);
function useReportQueryError() {
  const {
    notifications
  } = lib_atomEnvironment.useAtom();
  return (friendlyMessage, err) => {
    const opts = {
      dismissable: true
    };
    if (QueryError.is(err)) {
      if (err.isOffline) {
        opts.icon = 'alignment-unalign';
        opts.description = 'It looks like you’re offline right now.';
      } else if (err.networkError) {
        opts.description = 'The GitHub API reported an error.';
        opts.detail = `${err.status ?? ''} ${err.networkError.message}`.trim();
      } else {
        opts.detail = err.graphQLErrors.map(e => e.message).join('\n');
      }
    } else if (err instanceof Error) {
      opts.detail = err.stack;
    }
    notifications.addError(friendlyMessage, opts);
  };
}
/**
 * The base class for any errors encountered during GraphQL requests.
 */
class QueryError extends Error {
  static is(error) {
    return error instanceof QueryError;
  }
  static fromCombinedError(err) {
    return new QueryError(err.message, {
      cause: err,
      networkError: err.networkError,
      graphQLErrors: err.graphQLErrors,
      status: typeof err.response?.status === 'number' ? err.response.status : undefined
    });
  }
  constructor(message, options = {}) {
    super(message, {
      cause: options.cause
    });
    this.name = 'QueryError';
    this.networkError = options.networkError;
    this.graphQLErrors = options.graphQLErrors ?? [];
    this.status = options.status;
  }
  addErrors(...errors) {
    return this.graphQLErrors.push(...errors);
  }
  get isOffline() {
    return !!this.networkError && this.status === undefined;
  }
}
/** The API returned neither data nor an error. */
class UnknownQueryError extends QueryError {
  constructor() {
    super(...arguments);
    this.name = 'UnknownQueryError';
  }
}
function QueryErrorView(props) {
  let [errorViewProps] = solid.splitProps(props, ['retry', 'logout']);
  const queryError = () => QueryError.is(props.error) ? props.error : null;
  const status = () => queryError()?.status;
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return solid.createComponent(lib_views_errorView, solid.mergeProps({
        get title() {
          return props.error.message;
        },
        get descriptions() {
          return [props.error.stack ?? ''];
        },
        preformatted: true
      }, errorViewProps));
    },
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return status() === 401;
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
        get when() {
          return queryError()?.isOffline;
        },
        get children() {
          return solid.createComponent(OfflineView, {
            retry: () => props.retry?.()
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return web.memo(() => status() !== undefined)() && status() !== 200;
        },
        get children() {
          return solid.createComponent(lib_views_errorView, solid.mergeProps({
            get title() {
              return `Received an error response: ${status()}`;
            },
            get descriptions() {
              return [queryError()?.networkError?.message ?? ''];
            },
            preformatted: true
          }, errorViewProps));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return (queryError()?.graphQLErrors.length ?? 0) > 0;
        },
        get children() {
          return solid.createComponent(lib_views_errorView, solid.mergeProps({
            title: "Query errors reported",
            get descriptions() {
              return queryError()?.graphQLErrors.map(e => e.message);
            }
          }, errorViewProps));
        }
      })];
    }
  });
}

exports.QueryError = QueryError;
exports.UnknownQueryError = UnknownQueryError;
exports.default = QueryErrorView;
exports.useReportQueryError = useReportQueryError;
