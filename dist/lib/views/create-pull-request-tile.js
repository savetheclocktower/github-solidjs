'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
require('../../_commonjsHelpers.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div><strong>Repository not found</strong> for the remote <code></code>.<!>Do you need to update your <strong>remote URL</strong>?`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div>You are not currently on <strong>any branch</strong>.<strong>Create a new branch</strong>&nbsp; to share your work with a pull request.`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div>The repository at remote <code></code> is <strong>empty</strong>.<strong>Push a main branch</strong> to begin sharing your work.`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div>You are currently on your repository's <strong>default branch</strong>.<strong>Checkout or create a new branch</strong>&nbsp; to share your work with a pull request.`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div>Your current branch <strong>has not moved</strong> from the repository's default branch.<strong>Make some commits</strong>&nbsp; to share your work with a pull request.`),
  _tmpl$6 = /*#__PURE__*/web.template(`<div>Your current branch is <strong>configured</strong> to push to the remote <code></code>.<strong>Publish</strong> it to <code></code> instead?`),
  _tmpl$7 = /*#__PURE__*/web.template(`<div><div class=github-CreatePullRequestTile-controls><button class="github-CreatePullRequestTile-createPr btn btn-primary">`),
  _tmpl$8 = /*#__PURE__*/web.template(`<hr class=github-CreatePullRequestTile-divider>`);
function CreatePullRequestTile(props) {
  const isRepositoryNotFound = () => !props.repository;
  const isDetachedHead = () => !props.branches.getHeadBranch().isPresent();
  const hasNoDefaultRef = () => !props.repository?.defaultBranchRef;
  const defaultRef = () => {
    if (!props.repository) return null;
    let defRef = props.repository.defaultBranchRef;
    return defRef ?? null;
  };
  const isOnDefaultRef = () => {
    let defRef = defaultRef();
    if (!defRef) return false;
    let currentBranch = props.branches.getHeadBranch();
    return currentBranch.getPush().getRemoteRef() === `${defRef.prefix}${defRef.name}`;
  };
  const isSameAsDefaultRef = () => {
    let defRef = defaultRef();
    if (!defRef) return false;
    let currentBranch = props.branches.getHeadBranch();
    let mainBranches = props.branches.getPushSources(props.remote.getName(), `${defRef.prefix}${defRef.name}`);
    return mainBranches.some(branch => {
      return branch.getSha() === currentBranch.getSha();
    });
  };
  const pushesToDifferentRemote = () => {
    let p = props.branches.getHeadBranch().getPush();
    if (!p.isRemoteTracking()) return false;
    const pushRemoteName = p.getRemoteName();
    return pushRemoteName !== props.remote.getName();
  };
  const hasUpstreamBranch = () => {
    return props.branches.getHeadBranch().getUpstream().isPresent();
  };
  const classNames = () => index.classnames('github-CreatePullRequestTile-message');
  const createPrMessage = () => {
    if (props.pushInProgress) {
      return 'Pushing…';
    } else if (!hasUpstreamBranch() || pushesToDifferentRemote()) {
      return 'Publish + open new pull request';
    } else if ((props.aheadCount ?? 0) > 0) {
      return 'Push + open new pull request';
    }
    return 'Open new pull request';
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return isRepositoryNotFound();
        },
        get children() {
          var _el$ = _tmpl$(),
            _el$2 = _el$.firstChild,
            _el$3 = _el$2.nextSibling,
            _el$5 = _el$3.nextSibling,
            _el$6 = _el$5.nextSibling,
            _el$8 = _el$6.nextSibling;
            _el$8.nextSibling;
          web.insert(_el$5, () => props.remote.getName());
          web.insert(_el$, solid.createComponent(Divider, {}), _el$8);
          web.insert(_el$, solid.createComponent(lib_atom_octicon, {
            icon: "link"
          }), _el$8);
          solid.createRenderEffect(() => web.className(_el$, classNames()));
          return _el$;
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return isDetachedHead();
        },
        get children() {
          var _el$9 = _tmpl$2(),
            _el$0 = _el$9.firstChild,
            _el$1 = _el$0.nextSibling,
            _el$10 = _el$1.nextSibling,
            _el$11 = _el$10.nextSibling;
          web.insert(_el$9, solid.createComponent(Divider, {}), _el$11);
          web.insert(_el$9, solid.createComponent(lib_atom_octicon, {
            icon: "git-branch"
          }), _el$11);
          solid.createRenderEffect(() => web.className(_el$9, classNames()));
          return _el$9;
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return hasNoDefaultRef();
        },
        get children() {
          var _el$12 = _tmpl$3(),
            _el$13 = _el$12.firstChild,
            _el$14 = _el$13.nextSibling,
            _el$15 = _el$14.nextSibling,
            _el$17 = _el$15.nextSibling,
            _el$18 = _el$17.nextSibling,
            _el$19 = _el$18.nextSibling;
          web.insert(_el$14, () => props.remote.getName());
          web.insert(_el$12, solid.createComponent(Divider, {}), _el$19);
          web.insert(_el$12, solid.createComponent(lib_atom_octicon, {
            icon: "arrow-up"
          }), _el$19);
          solid.createRenderEffect(() => web.className(_el$12, classNames()));
          return _el$12;
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return isOnDefaultRef();
        },
        get children() {
          var _el$20 = _tmpl$4(),
            _el$21 = _el$20.firstChild,
            _el$22 = _el$21.nextSibling,
            _el$23 = _el$22.nextSibling,
            _el$24 = _el$23.nextSibling;
          web.insert(_el$20, solid.createComponent(Divider, {}), _el$24);
          web.insert(_el$20, solid.createComponent(lib_atom_octicon, {
            icon: "git-branch"
          }), _el$24);
          solid.createRenderEffect(() => web.className(_el$20, classNames()));
          return _el$20;
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return isSameAsDefaultRef();
        },
        get children() {
          var _el$25 = _tmpl$5(),
            _el$26 = _el$25.firstChild,
            _el$27 = _el$26.nextSibling,
            _el$28 = _el$27.nextSibling,
            _el$29 = _el$28.nextSibling;
          web.insert(_el$25, solid.createComponent(Divider, {}), _el$29);
          web.insert(_el$25, solid.createComponent(lib_atom_octicon, {
            icon: "git-commit"
          }), _el$29);
          solid.createRenderEffect(() => web.className(_el$25, classNames()));
          return _el$25;
        }
      }), solid.createComponent(solid.Match, {
        when: true,
        get children() {
          var _el$30 = _tmpl$7(),
            _el$42 = _el$30.firstChild,
            _el$43 = _el$42.firstChild;
          web.insert(_el$30, solid.createComponent(solid.Show, {
            get when() {
              return pushesToDifferentRemote();
            },
            get children() {
              var _el$31 = _tmpl$6(),
                _el$32 = _el$31.firstChild,
                _el$33 = _el$32.nextSibling,
                _el$34 = _el$33.nextSibling,
                _el$36 = _el$34.nextSibling,
                _el$37 = _el$36.nextSibling,
                _el$38 = _el$37.nextSibling,
                _el$39 = _el$38.nextSibling,
                _el$41 = _el$39.nextSibling;
              web.insert(_el$36, () => props.branches.getHeadBranch().getPush().getRemoteName());
              web.insert(_el$31, solid.createComponent(Divider, {}), _el$38);
              web.insert(_el$31, solid.createComponent(lib_atom_octicon, {
                icon: "cloud-upload"
              }), _el$38);
              web.insert(_el$41, () => props.remote.getName());
              solid.createRenderEffect(() => web.className(_el$31, classNames()));
              return _el$31;
            }
          }), _el$42);
          web.addEventListener(_el$43, "click", props.onCreatePr, true);
          web.insert(_el$43, createPrMessage);
          solid.createRenderEffect(() => _el$43.disabled = props.pushInProgress);
          return _el$30;
        }
      })];
    }
  });
}
function Divider() {
  return _tmpl$8();
}
web.delegateEvents(["click"]);

module.exports = CreatePullRequestTile;
