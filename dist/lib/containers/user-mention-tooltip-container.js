'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_graphql_index = require('../graphql/index.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../../graphql.web.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div><span>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div><span> members`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-UserMentionTooltip><div class=github-UserMentionTooltip-avatar><img alt="repository owner's avatar"></div><div class=github-UserMentionTooltip-info><div class=github-UserMentionTooltip-info-username><strong></strong></div><div><span> repositories</span></div></div><div>`);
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
function UserMentionTooltipContainer(props) {
  const owner = () => lib_graphql_index.readFragment(USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER, props.repositoryOwner);
  const company = () => {
    let repoOwner = owner();
    if (repoOwner.__typename === 'User') {
      return repoOwner.company;
    }
    return null;
  };
  const membersWithRole = () => {
    let repoOwner = owner();
    if (repoOwner.__typename === 'Organization') {
      return repoOwner.membersWithRole;
    }
    return null;
  };
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$2.nextSibling,
      _el$5 = _el$4.firstChild,
      _el$6 = _el$5.firstChild,
      _el$10 = _el$5.nextSibling,
      _el$11 = _el$10.firstChild,
      _el$12 = _el$11.firstChild,
      _el$13 = _el$4.nextSibling;
    web.insert(_el$5, solid.createComponent(lib_atom_octicon, {
      icon: "mention"
    }), _el$6);
    web.insert(_el$6, () => owner().login);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return company();
      },
      get children() {
        var _el$7 = _tmpl$(),
          _el$8 = _el$7.firstChild;
        web.insert(_el$7, solid.createComponent(lib_atom_octicon, {
          icon: "briefcase"
        }), _el$8);
        web.insert(_el$8, company);
        return _el$7;
      }
    }), _el$10);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return membersWithRole();
      },
      get children() {
        var _el$9 = _tmpl$2(),
          _el$0 = _el$9.firstChild,
          _el$1 = _el$0.firstChild;
        web.insert(_el$9, solid.createComponent(lib_atom_octicon, {
          icon: "organization"
        }), _el$0);
        web.insert(_el$0, () => membersWithRole().totalCount, _el$1);
        return _el$9;
      }
    }), _el$10);
    web.insert(_el$10, solid.createComponent(lib_atom_octicon, {
      icon: "repo"
    }), _el$11);
    web.insert(_el$11, () => owner().repositories.totalCount, _el$12);
    _el$13.style.setProperty("clear", "both");
    solid.createRenderEffect(() => web.setAttribute(_el$3, "src", owner().avatarUrl));
    return _el$;
  })();
}

exports.USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER = USER_MENTION_TOOLTIP_CONTAINER_REPOSITORY_OWNER;
exports.default = UserMentionTooltipContainer;
