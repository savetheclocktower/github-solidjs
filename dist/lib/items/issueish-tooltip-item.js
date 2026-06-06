'use strict';

var web = require('../../web.js');
var index = require('../../index5.js');
var lib_containers_issueishTooltipContainer = require('../containers/issueish-tooltip-container.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var solid = require('../../solid.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../atom/octicon.js');
require('../../worker-manager.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('./stub-item.js');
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
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');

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
  constructor(issueishUrl) {
    this._element = null;
    this.issueishUrl = issueishUrl;
  }
  getElement() {
    return this.element;
  }
  get element() {
    if (this._element) return this.element;
    this._element = document.createElement('div');
    web.render(() => {
      const _self$ = this;
      return solid.createComponent(IssueishTooltipItemView, {
        get issueishUrl() {
          return _self$.issueishUrl;
        }
      });
    }, this._element);
    return this._element;
  }
  destroy() {
    this.element.remove();
  }
}

module.exports = IssueishTooltipItem;
