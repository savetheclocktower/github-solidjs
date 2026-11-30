'use strict';

var web = require('../../web.js');
var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_containers_issueishTooltipContainer = require('../containers/issueish-tooltip-container.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/octicon.js');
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
require('./changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('./file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../graphql.web.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>Could not load information`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-Loader><span class=github-Spinner>`);
const ISSUEISH_TOOLTIP_CONTAINER_RESOURCE = lib_graphql_index.graphql(`
  fragment issueishTooltipContainer_resource on UniformResourceLocatable {
    __typename

    ... on Issue {
      issueState: state
      number
      title
      repository {
        name
        owner {
          login
        }
      }
      author {
        login
        avatarUrl
      }
    }
    ... on PullRequest {
      prState: state
      number
      title
      repository {
        name
        owner {
          login
        }
      }
      author {
        login
        avatarUrl
      }
    }
  }
`);
const QUERY = lib_graphql_index.graphql(`
    query issueishTooltipItemQuery($issueishUrl: URI!) {
      resource(url: $issueishUrl) {
        ...issueishTooltipContainer_resource
      }
    }
  `, [ISSUEISH_TOOLTIP_CONTAINER_RESOURCE]);
function createIssueishTooltipItemQuery(issueishUrl) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const queryKey = lib_queries_keys.KEYS.issueishTooltipItem(issueishUrl);
  return index.useQuery(() => ({
    queryKey,
    async queryFn() {
      let result = await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, {
        issueishUrl
      });
      return result;
    }
  }));
}
function IssueishTooltipItemView(props) {
  let $query = createIssueishTooltipItemQuery(props.issueishUrl);
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return _tmpl$();
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !!$query.data;
        },
        get children() {
          return solid.createComponent(lib_containers_issueishTooltipContainer, solid.mergeProps(() => $query.data));
        }
      }), solid.createComponent(solid.Match, {
        when: true,
        get children() {
          return _tmpl$2();
        }
      })];
    }
  });
}
class IssueishTooltipItem {
  /**
   * @param owner The reactive owner of the component that shows this tooltip
   *   (`getOwner()` there). The tooltip renders in its own root, outside that
   *   component's tree, so it needs the owner to see its contexts (query
   *   client, GitHub client, Atom services).
   */
  constructor(issueishUrl, owner) {
    this._element = null;
    this.disposeView = null;
    this.issueishUrl = issueishUrl;
    this.owner = owner;
  }
  getElement() {
    return this.element;
  }
  get element() {
    if (this._element) return this._element;
    const element = document.createElement('div');
    this._element = element;
    this.disposeView = solid.createRoot(dispose => {
      web.insert(element, () => {
        const _self$ = this;
        return solid.createComponent(IssueishTooltipItemView, {
          get issueishUrl() {
            return _self$.issueishUrl;
          }
        });
      });
      return dispose;
    }, this.owner ?? undefined);
    return element;
  }
  destroy() {
    this.disposeView?.();
    this.disposeView = null;
    this._element?.remove();
    this._element = null;
  }
}

module.exports = IssueishTooltipItem;
