'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../graphql.web.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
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
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>Could not load information`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div>No such user or organization`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div><span>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div><span> members`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div class=github-UserMentionTooltip><div class=github-UserMentionTooltip-avatar><img alt="repository owner's avatar"></div><div class=github-UserMentionTooltip-info><div class=github-UserMentionTooltip-info-username><strong></strong></div><div><span> repositories`),
  _tmpl$6 = /*#__PURE__*/web.template(`<div class=github-Loader><span class=github-Spinner>`);
const USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER = lib_graphql_index.graphql(`
  fragment userMentionTooltipContainer_repositoryOwner on RepositoryOwner {
    login
    avatarUrl
    repositories {
      totalCount
    }
    ... on User {
      company
    }
    ... on Organization {
      membersWithRole {
        totalCount
      }
    }
  }
`);
const QUERY = lib_graphql_index.graphql(`
    query userMentionTooltipItemQuery($username: String!) {
      repositoryOwner(login: $username) {
        ...userMentionTooltipContainer_repositoryOwner
      }
    }
  `, [USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER]);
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
  const $query = createUserMentionTooltipItemQuery(solid.untrack(() => props.username));
  const owner = () => $query.data?.repositoryOwner ?? null;
  // A repository owner is either a user (who may have a company) or an
  // organization (which has members).
  const company = () => {
    let o = owner();
    return o && 'company' in o ? o.company : null;
  };
  const memberCount = () => {
    let o = owner();
    return o && 'membersWithRole' in o ? o.membersWithRole.totalCount : null;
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
          return web.memo(() => !!$query.isSuccess)() && !owner();
        },
        get children() {
          return _tmpl$2();
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isSuccess;
        },
        get children() {
          var _el$3 = _tmpl$5(),
            _el$4 = _el$3.firstChild,
            _el$5 = _el$4.firstChild,
            _el$6 = _el$4.nextSibling,
            _el$7 = _el$6.firstChild,
            _el$8 = _el$7.firstChild,
            _el$12 = _el$7.nextSibling,
            _el$13 = _el$12.firstChild,
            _el$14 = _el$13.firstChild;
          web.insert(_el$7, solid.createComponent(lib_atom_octicon, {
            icon: "mention"
          }), _el$8);
          web.insert(_el$8, () => owner().login);
          web.insert(_el$6, solid.createComponent(solid.Show, {
            get when() {
              return company();
            },
            get children() {
              var _el$9 = _tmpl$3(),
                _el$0 = _el$9.firstChild;
              web.insert(_el$9, solid.createComponent(lib_atom_octicon, {
                icon: "briefcase"
              }), _el$0);
              web.insert(_el$0, company);
              return _el$9;
            }
          }), _el$12);
          web.insert(_el$6, solid.createComponent(solid.Show, {
            get when() {
              return memberCount() !== null;
            },
            get children() {
              var _el$1 = _tmpl$4(),
                _el$10 = _el$1.firstChild,
                _el$11 = _el$10.firstChild;
              web.insert(_el$1, solid.createComponent(lib_atom_octicon, {
                icon: "organization"
              }), _el$10);
              web.insert(_el$10, memberCount, _el$11);
              return _el$1;
            }
          }), _el$12);
          web.insert(_el$12, solid.createComponent(lib_atom_octicon, {
            icon: "repo"
          }), _el$13);
          web.insert(_el$13, () => owner().repositories.totalCount, _el$14);
          solid.createRenderEffect(() => web.setAttribute(_el$5, "src", owner().avatarUrl));
          return _el$3;
        }
      }), solid.createComponent(solid.Match, {
        when: true,
        get children() {
          return _tmpl$6();
        }
      })];
    }
  });
}
class UserMentionTooltipItem {
  /**
   * @param owner The reactive owner of the component that shows this tooltip
   *   (`getOwner()` there). The tooltip renders in its own root, outside that
   *   component's tree, so it needs the owner to see its contexts (query
   *   client, GitHub client, Atom services).
   */
  constructor(username, owner) {
    this._element = null;
    this.disposeView = null;
    this.username = username.startsWith('@') ? username.substring(1) : username;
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
        return solid.createComponent(UserMentionTooltipItemView, {
          get username() {
            return _self$.username;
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

exports.USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER = USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER;
exports.default = UserMentionTooltipItem;
