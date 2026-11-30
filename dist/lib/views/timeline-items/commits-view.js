'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_atom_octicon = require('../../atom/octicon.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_views_timelineItems_commitView = require('./commit-view.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../graphql.web.js');
require('../../../helpers.js');
require('atom');
require('../../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../items/changed-file-item.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../package-config.js');
require('../../../package-json.js');
require('../../items/file-patch-pane-item.js');
require('../../atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=info-row><span class=comment-message-header> added some commits...`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class="timeline-item commits">`);
const COMMITS_VIEW_NODES = lib_graphql_index.graphql(`
    fragment commitsView_nodes on PullRequestCommit {
      commit {
        id
        author {
          name
          user {
            login
          }
        }
        ...commitView_commit
      }
    }
  `, [lib_views_timelineItems_commitView.COMMIT_VIEW_COMMIT]);
// "alice", "alice and bob", or "alice, bob, and others".
function summarizeNames(commits) {
  const names = new Set();
  for (const commit of commits) {
    const name = commit.author?.user?.login ?? commit.author?.name;
    if (name) names.add(name);
  }
  const list = Array.from(names);
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  if (list.length > 2) return `${list[0]}, ${list[1]}, and others`;
  return 'Someone';
}
/** A run of consecutive commits pushed to the pull request. */
function CommitsView(props) {
  const commits = () => props.nodes.map(node => node.commit);
  return (() => {
    var _el$ = _tmpl$2();
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.nodes.length > 1;
      },
      get children() {
        var _el$2 = _tmpl$(),
          _el$3 = _el$2.firstChild,
          _el$4 = _el$3.firstChild;
        web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
          "class": "pre-timeline-item-icon",
          icon: "repo-push"
        }), _el$3);
        web.insert(_el$3, () => summarizeNames(commits()), _el$4);
        return _el$2;
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return commits();
      },
      children: commit => solid.createComponent(lib_views_timelineItems_commitView.default, {
        commit: commit,
        get onBranch() {
          return props.onBranch;
        },
        get openCommit() {
          return props.openCommit;
        }
      })
    }), null);
    return _el$;
  })();
}

exports.COMMITS_VIEW_NODES = COMMITS_VIEW_NODES;
exports.default = CommitsView;
