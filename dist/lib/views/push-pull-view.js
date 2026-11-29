'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_tooltip = require('../atom/tooltip.js');
require('../../_commonjsHelpers.js');
require('../atom-environment.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<span class=secondary><span>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span><span>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div>`);
function getIconClass(icon, animation) {
  if (!icon) return '';
  return index.cx('github-PushPull-icon', 'icon', `icon-${icon}`, {
    [`animate-${animation}`]: !!animation
  });
}
function PushPullView(rawProps) {
  let props = solid.mergeProps({
    isSyncing: false,
    isFetching: false,
    isPulling: false,
    isPushing: false,
    behindCount: 0,
    aheadCount: 0,
    originExists: false
  }, rawProps);
  let refTileNode;
  const onClickPush = event => {
    if (props.isSyncing) return;
    props.push({
      force: event.metaKey || event.ctrlKey,
      setUpstream: !props.currentRemote.isPresent()
    });
  };
  const onClickPull = _event => {
    if (props.isSyncing) return;
    props.pull();
  };
  const onClickPushPull = event => {
    if (props.isSyncing) return;
    if (event.metaKey || event.ctrlKey) {
      props.push({
        force: true
      });
    } else {
      props.pull();
    }
  };
  const onClickPublish = _event => {
    if (props.isSyncing) return;
    props.push({
      setUpstream: !props.currentRemote.isPresent()
    });
  };
  const onClickFetch = _event => {
    if (props.isSyncing) return;
    props.fetch();
  };
  const tileStates = solid.createMemo(() => {
    const modKey = process.platform === 'darwin' ? 'Cmd' : 'Ctrl';
    return {
      fetching: {
        tooltip: 'Fetching from remote',
        icon: 'sync',
        text: 'Fetching',
        iconAnimation: 'rotate'
      },
      pulling: {
        tooltip: 'Pulling from remote',
        icon: 'arrow-down',
        text: 'Pulling',
        iconAnimation: 'down'
      },
      pushing: {
        tooltip: 'Pushing to remote',
        icon: 'arrow-up',
        text: 'Pushing',
        iconAnimation: 'up'
      },
      ahead: {
        onClick: onClickPush,
        tooltip: `Click to push<br />${modKey}-click to force push<br />Right-click for more`,
        icon: 'arrow-up',
        text: `Push ${props.aheadCount}`
      },
      behind: {
        onClick: onClickPull,
        tooltip: 'Click to pull<br />Right-click for more',
        icon: 'arrow-down',
        text: `Pull ${props.behindCount}`
      },
      aheadBehind: {
        onClick: onClickPushPull,
        tooltip: `Click to pull<br />${modKey}-click to force push<br />Right-click for more`,
        icon: 'arrow-down',
        text: `Pull ${props.behindCount}`,
        secondaryIcon: 'arrow-up',
        secondaryText: `${props.aheadCount} `
      },
      published: {
        onClick: onClickFetch,
        tooltip: 'Click to fetch<br />Right-click for more',
        icon: 'sync',
        text: 'Fetch'
      },
      unpublished: {
        onClick: onClickPublish,
        tooltip: 'Click to set up a remote tracking branch<br />Right-click for more',
        icon: 'cloud-upload',
        text: 'Publish'
      },
      noRemote: {
        tooltip: 'There is no remote named "origin"',
        icon: 'stop',
        text: 'No remote'
      },
      detached: {
        tooltip: 'Create a branch if you wish to push your work anywhere',
        icon: 'stop',
        text: 'Not on branch'
      }
    };
  });
  const isAhead = () => props.aheadCount > 0;
  const isBehind = () => props.behindCount > 0;
  const isUnpublished = () => !props.currentRemote.isPresent();
  const isDetached = () => props.currentBranch.isDetached();
  const isFetching = () => props.isFetching;
  const isPulling = () => props.isPulling;
  const isPushing = () => props.isPushing;
  const hasOrigin = () => !!props.originExists;
  const tileState = solid.createMemo(() => {
    let states = tileStates();
    if (isFetching()) {
      return states.fetching;
    } else if (isPulling()) {
      return states.pulling;
    } else if (isPushing()) {
      return states.pushing;
    } else if (isAhead() && !isBehind() && !isUnpublished()) {
      return states.ahead;
    } else if (isBehind() && !isAhead() && !isUnpublished()) {
      return states.behind;
    } else if (isBehind() && isAhead() && !isUnpublished()) {
      return states.aheadBehind;
    } else if (!isBehind() && !isAhead() && !isUnpublished() && !isDetached()) {
      return states.published;
    } else if (isUnpublished() && !isDetached() && hasOrigin()) {
      return states.unpublished;
    } else if (isUnpublished() && !isDetached() && !hasOrigin()) {
      return states.noRemote;
    } else if (isDetached()) {
      return states.detached;
    }
    return null;
  });
  const classNames = () => index.cx('github-PushPull', 'inline-block', {
    'github-branch-detached': isDetached()
  });
  return (() => {
    var _el$ = _tmpl$3();
    var _ref$ = refTileNode;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refTileNode = _el$;
    _el$.addEventListener("click", event => tileState()?.onClick?.(event));
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return !!tileState();
      },
      get children() {
        return [(() => {
          var _el$2 = _tmpl$2(),
            _el$5 = _el$2.firstChild;
          web.insert(_el$2, solid.createComponent(solid.Show, {
            get when() {
              return !!tileState().secondaryText;
            },
            get children() {
              var _el$3 = _tmpl$(),
                _el$4 = _el$3.firstChild;
              web.insert(_el$3, () => tileState().secondaryText, null);
              solid.createRenderEffect(() => web.className(_el$4, getIconClass(tileState().secondaryIcon)));
              return _el$3;
            }
          }), _el$5);
          web.insert(_el$2, () => tileState().text, null);
          solid.createRenderEffect(() => web.className(_el$5, getIconClass(tileState().icon, tileState().iconAnimation)));
          return _el$2;
        })(), solid.createComponent(lib_atom_tooltip, {
          target: refTileNode,
          get title() {
            return tileState().tooltip;
          }
        })];
      }
    }));
    solid.createRenderEffect(() => web.className(_el$, classNames()));
    return _el$;
  })();
}

module.exports = PushPullView;
