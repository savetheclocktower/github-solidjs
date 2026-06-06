'use strict';

var web = require('../../web.js');
var index = require('../../index5.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_containers_userMentionTooltipContainer = require('../containers/user-mention-tooltip-container.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var solid = require('../../solid.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../../graphql.web.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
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
require('../shared/keytar-strategy.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>Could not load information`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div><span>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div><span> members`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class=github-UserMentionTooltip><div class=github-UserMentionTooltip-avatar><img alt="repository owner's avatar"></div><div class=github-UserMentionTooltip-info><div class=github-UserMentionTooltip-info-username><strong></strong></div><div><span> repositories</span></div></div><div>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div class=github-Loader><span class=github-Spinner>`);
const QUERY = lib_graphql_index.graphql(`
    query userMentionTooltipItemQuery($username: String!) {
      repositoryOwner(login: $username) {
        ...userMentionTooltipContainer_repositoryOwner
      }
    }
  `, [lib_containers_userMentionTooltipContainer.USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER]);
class UserMentionTooltipItem {
  constructor(username) {
    this.username = username.startsWith('@') ? username.substring(1) : username;
  }
  getElement() {
    return this.element;
  }
  get element() {
    if (this._element) return this._element;
    this._element = document.createElement('div');
    web.render(() => {
      const _self$ = this;
      return solid.createComponent(UserMentionTooltipItemView, {
        get username() {
          return _self$.username;
        }
      });
    }, this._element);
    return this._element;
  }
  destroy() {
    this.element.remove();
  }
}
function createUserMentionTooltipItemQuery(username) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useQuery(() => ({
    queryKey: lib_queries_keys.KEYS.userMentionTooltipItem(username),
    async queryFn() {
      return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, {
        username
      });
    }
  }));
}
function UserMentionTooltipItemView(props) {
  const $query = createUserMentionTooltipItemQuery(props.username);
  const owner = () => {
    if (!$query.data) return null;
    return $query.data.repositoryOwner;
  };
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
          return $query.isSuccess;
        },
        get children() {
          var _el$2 = _tmpl$4(),
            _el$3 = _el$2.firstChild,
            _el$4 = _el$3.firstChild,
            _el$5 = _el$3.nextSibling,
            _el$6 = _el$5.firstChild,
            _el$7 = _el$6.firstChild,
            _el$11 = _el$6.nextSibling,
            _el$12 = _el$11.firstChild,
            _el$13 = _el$12.firstChild,
            _el$14 = _el$5.nextSibling;
          web.insert(_el$6, solid.createComponent(lib_atom_octicon, {
            icon: "mention"
          }), _el$7);
          web.insert(_el$7, () => owner().login);
          web.insert(_el$5, solid.createComponent(solid.Show, {
            get when() {
              return owner()?.company;
            },
            get children() {
              var _el$8 = _tmpl$2(),
                _el$9 = _el$8.firstChild;
              web.insert(_el$8, solid.createComponent(lib_atom_octicon, {
                icon: "briefcase"
              }), _el$9);
              web.insert(_el$9, () => owner().company);
              return _el$8;
            }
          }), _el$11);
          web.insert(_el$5, solid.createComponent(solid.Show, {
            get when() {
              return owner()?.membersWithRole;
            },
            get children() {
              var _el$0 = _tmpl$3(),
                _el$1 = _el$0.firstChild,
                _el$10 = _el$1.firstChild;
              web.insert(_el$0, solid.createComponent(lib_atom_octicon, {
                icon: "organization"
              }), _el$1);
              web.insert(_el$1, () => owner().membersWithRole.totalCount, _el$10);
              return _el$0;
            }
          }), _el$11);
          web.insert(_el$11, solid.createComponent(lib_atom_octicon, {
            icon: "repo"
          }), _el$12);
          web.insert(_el$12, () => owner().repositories.totalCount, _el$13);
          _el$14.style.setProperty("clear", "both");
          solid.createRenderEffect(() => web.setAttribute(_el$4, "src", owner().avatarUrl));
          return _el$2;
        }
      }), solid.createComponent(solid.Match, {
        when: true,
        get children() {
          return _tmpl$5();
        }
      })];
    }
  });
}

module.exports = UserMentionTooltipItem;
