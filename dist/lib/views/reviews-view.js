'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var eventKit = require('../../event-kit.js');
require('path');
var solid = require('../../solid.js');
require('atom');
var lib_helpers = require('../../helpers.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_octicon = require('../atom/octicon.js');
require('../controllers/pr-checkout-controller.js');
var lib_views_actionableReviewView = require('./actionable-review-view.js');
var lib_views_checkoutButton = require('./checkout-button.js');
var lib_views_githubDotcomMarkdown = require('./github-dotcom-markdown.js');
var lib_views_issueishLink = require('./issueish-link.js');
var lib_views_timeAgo = require('./time-ago.js');
require('../../_commonjsHelpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../models/enableable-operation.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('../package-config.js');
require('./git-timings-view.js');
require('../worker-manager.js');
require('electron');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../atom/atom-text-editor.js');
require('../atom-environment.js');
require('../items/issueish-tooltip-item.js');
require('../../index3.js');
require('../containers/issueish-tooltip-container.js');
require('../hooks/use-github-client.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../items/issueish-detail-item.js');
require('../../moment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class="github-Review-authorAssociationBadge badge">`),
  _tmpl$7 = /*#__PURE__*/web.template(`<span class=github-Review-edited>&nbsp;•&nbsp;<a class=github-Review-edited>edited`),
  _tmpl$11 = /*#__PURE__*/web.template(`<div class=github-Reviews-emptyState><img src=atom://github/img/mona.svg alt="Mona the octocat in spaaaccee"class=github-Reviews-emptyImg><div class=github-Reviews-emptyText>pull request has no reviews</div><button class="github-Reviews-emptyCallToActionButton btn"><a>Start a new review`),
  _tmpl$12 = /*#__PURE__*/web.template(`<details class="github-Reviews-section summaries"><summary class=github-Reviews-header><span class=github-Reviews-title>Summaries</span></summary><main class=github-Reviews-container>`),
  _tmpl$13 = /*#__PURE__*/web.template(`<div class=github-Reviews><header class=github-Reviews-topHeader><span class="icon icon-comment-discussion"></span><span class=github-Reviews-headerTitle>Reviews for&nbsp;<span class=github-Reviews-clickable>/<!>#</span></span><button></button></header><div class=github-Reviews-list>`),
  _tmpl$14 = /*#__PURE__*/web.template(`<div class=github-ReviewSummary>`),
  _tmpl$15 = /*#__PURE__*/web.template(`<header class=github-Review-header><div class=github-Review-header-authorData><span></span><img class=github-ReviewSummary-avatar><a class=github-ReviewSummary-username></a><span class=github-ReviewSummary-type>`),
  _tmpl$16 = /*#__PURE__*/web.template(`<main class=github-ReviewSummary-comment>`);
const REVIEW_DECISION_MAP = {
  APPROVED: {
    icon: 'icon-check',
    copy: 'approved these changes'
  },
  COMMENTED: {
    icon: 'icon-comment',
    copy: 'commented'
  },
  CHANGES_REQUESTED: {
    icon: 'icon-alert',
    copy: 'requested changes'
  }
};
function iconAndCopyForReviewState(state) {
  return REVIEW_DECISION_MAP[state] ?? {
    icon: '',
    copy: ''
  };
}
const authorAssociationText = {
  MEMBER: 'Member',
  OWNER: 'Owner',
  COLLABORATOR: 'Collaborator',
  CONTRIBUTOR: 'Contributor',
  FIRST_TIME_CONTRIBUTOR: 'First-time contributor',
  FIRST_TIMER: 'First-timer',
  NONE: null,
  MANNEQUIN: null
};
function ReviewsView(props) {
  const replyEditors = new Map();
  const threadHolders = new Map();
  const [isRefreshing, setIsRefreshing] = solid.createSignal(false);
  let subs = new eventKit.eventKitExports.CompositeDisposable();
  const renderAuthorAssociation = entity => {
    let text = authorAssociationText[entity.authorAssociation];
    if (!text) return null;
    return (() => {
      var _el$ = _tmpl$();
      web.insert(_el$, text);
      return _el$;
    })();
  };
  const scrollToThread = threadID => {
    let threadHolder = threadHolders.get(threadID);
    // @ts-ignore Non-standard
    threadHolder?.scrollIntoViewIfNeeded();
  };
  const switchToIssueish = async (owner, name, number) => {
    await props.openIssueish(owner, name, number);
  };
  const openIssueishLinkUrlInNewTab = url => {
    const {
      repoOwner,
      repoName,
      issueishNumber
    } = lib_views_issueishLink.getDataFromGithubUrl(url);
    return props.openIssueish(repoOwner, repoName, issueishNumber);
  };
  const toggleSummaries = event => {
    event.preventDefault();
    if (props.summarySectionOpen) {
      props.hideSummaries();
    } else {
      props.showSummaries();
    }
  };
  const submitReply = (replyEditor, thread, lastComment) => {
    if (!replyEditor) {
      throw new Error('No reply editor');
    }
    if (!lastComment) {
      throw new Error('No parent comment');
    }
    let body = replyEditor.getText();
    const didSubmitComment = () => {
      replyEditor.setText('', {
        bypassReadOnly: true
      });
    };
    const didFailComment = () => {
      replyEditor.setText(body, {
        bypassReadOnly: true
      });
    };
    return props.addSingleComment(body, thread.id, lastComment.id, lastComment.path, lastComment.line,
    // lastComment.position,
    {
      didSubmitComment,
      didFailComment
    });
  };
  const submitCurrentComment = event => {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    let threadID = event.currentTarget.dataset.threadID;
    if (!threadID) return null;
    let {
      thread,
      comments
    } = props.commentThreads.find(each => each.thread.id === threadID);
    let replyEditor = replyEditors.get(threadID);
    return submitReply(replyEditor, thread, lib_helpers.last(comments));
  };
  solid.onMount(() => {
    if (props.scrollToThreadID) {
      scrollToThread(props.scrollToThreadID);
    }
  });
  solid.createEffect(solid.on(() => props.scrollToThreadID, threadID => {
    if (!threadID) return;
    scrollToThread(threadID);
  }));
  const refresh = () => {
    if (isRefreshing()) return;
    setIsRefreshing(true);
    let sub;
    let result = props.refetch(() => {
      if (sub) subs.remove(sub);
      setIsRefreshing(false);
    });
    if (lib_helpers.isDisposable(result)) {
      sub = result;
      subs.add(sub);
    }
  };
  const [refRoot, setRefRoot] = solid.createSignal();
  const refreshButtonClassNames = () => index.classnames('github-Reviews-headerButton github-Reviews-clickable icon icon-repo-sync', {
    refreshing: isRefreshing()
  });
  function renderEditedLink(entity) {
    if (!entity.lastEditedAt) return null;
    return (() => {
      var _el$0 = _tmpl$7(),
        _el$1 = _el$0.firstChild,
        _el$10 = _el$1.nextSibling;
      solid.createRenderEffect(() => web.setAttribute(_el$10, "href", entity.url));
      return _el$0;
    })();
  }
  const renderReviewCommentThreads = () => {
    let commentThreads = props.commentThreads;
    if (commentThreads.length === 0) return null;
    commentThreads.filter(pair => pair.thread.isResolved);
    commentThreads.filter(pair => !pair.thread.isResolved);
  };
  const renderEmptyState = () => {
    let {
      number,
      repo,
      owner
    } = props;
    // TODO: Make open the review flow in Pulsar instead of on GitHub
    const pullRequestURL = `https://www.github.com/${owner}/${repo}/pull/${number}/files/`;
    return (() => {
      var _el$37 = _tmpl$11(),
        _el$38 = _el$37.firstChild,
        _el$39 = _el$38.nextSibling,
        _el$40 = _el$39.nextSibling,
        _el$41 = _el$40.firstChild;
      web.setAttribute(_el$41, "href", pullRequestURL);
      return _el$37;
    })();
  };
  return (() => {
    var _el$42 = _tmpl$13(),
      _el$43 = _el$42.firstChild,
      _el$44 = _el$43.firstChild,
      _el$45 = _el$44.nextSibling,
      _el$46 = _el$45.firstChild,
      _el$47 = _el$46.nextSibling,
      _el$48 = _el$47.firstChild,
      _el$50 = _el$48.nextSibling;
      _el$50.nextSibling;
      var _el$51 = _el$45.nextSibling,
      _el$52 = _el$43.nextSibling;
    web.use(setRefRoot, _el$42);
    web.insert(_el$42, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      get target() {
        return refRoot();
      },
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "github:more-context",
          get callback() {
            return props.moreContext;
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github:less-context",
          get callback() {
            return props.lessContext;
          }
        })];
      }
    }), _el$43);
    web.insert(_el$42, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      target: ".github-Review-reply",
      get children() {
        return solid.createComponent(lib_atom_commands.Command, {
          command: "github:submit-comment",
          callback: submitCurrentComment
        });
      }
    }), _el$43);
    web.addEventListener(_el$47, "click", props.openPR, true);
    web.insert(_el$47, () => props.owner, _el$48);
    web.insert(_el$47, () => props.repo, _el$50);
    web.insert(_el$47, () => props.number, null);
    _el$51.$$click = refresh;
    web.insert(_el$43, solid.createComponent(lib_views_checkoutButton, {
      get checkoutOperation() {
        return props.checkoutOperation;
      },
      classNamePrefix: "github-Reviews-checkoutButton--",
      "class": "github-Reviews-headerButton"
    }), null);
    web.insert(_el$52, solid.createComponent(solid.Switch, {
      get fallback() {
        return renderEmptyState();
      },
      get children() {
        return solid.createComponent(solid.Match, {
          get when() {
            return props.summaries.length > 0;
          },
          get children() {
            var _el$53 = _tmpl$12(),
              _el$54 = _el$53.firstChild,
              _el$55 = _el$54.nextSibling;
            _el$54.$$click = toggleSummaries;
            web.insert(_el$55, solid.createComponent(solid.For, {
              get each() {
                return props.summaries;
              },
              children: review => {
                let {
                  icon,
                  copy
                } = iconAndCopyForReviewState(review.state);
                // Filter non-actionable empty summary comments from this
                // view.
                if (review.state === 'PENDING' || review.state === 'COMMENTED' && review.bodyHTML === '') {
                  return null;
                }
                const author = review.author || lib_helpers.GHOST_USER;
                return (() => {
                  var _el$56 = _tmpl$14();
                  web.insert(_el$56, solid.createComponent(lib_views_actionableReviewView, {
                    originalContent: review,
                    get confirm() {
                      return props.confirm;
                    },
                    get commands() {
                      return props.commands;
                    },
                    get contentUpdater() {
                      return props.updateSummary;
                    },
                    render: showActionsMenu => {
                      return [(() => {
                        var _el$57 = _tmpl$15(),
                          _el$58 = _el$57.firstChild,
                          _el$59 = _el$58.firstChild,
                          _el$60 = _el$59.nextSibling,
                          _el$61 = _el$60.nextSibling,
                          _el$62 = _el$61.nextSibling;
                        web.className(_el$59, `github-ReviewSummary-icon icon ${icon}`);
                        web.insert(_el$61, () => author.login);
                        web.insert(_el$62, copy);
                        web.insert(_el$58, () => renderEditedLink(review), null);
                        web.insert(_el$58, () => renderAuthorAssociation(review), null);
                        web.insert(_el$57, solid.createComponent(lib_views_timeAgo, {
                          "class": "github-ReviewSummary-timeAgo",
                          get time() {
                            return review.submittedAt ?? '';
                          },
                          displayStyle: "short"
                        }), null);
                        web.insert(_el$57, solid.createComponent(lib_atom_octicon, {
                          icon: "ellipses",
                          "class": "github-Review-actionsMenu",
                          onClick: event => showActionsMenu(event, review, review.author)
                        }), null);
                        solid.createRenderEffect(_p$ => {
                          var _v$0 = author.avatarUrl,
                            _v$1 = author.login,
                            _v$10 = author.url;
                          _v$0 !== _p$.e && web.setAttribute(_el$60, "src", _p$.e = _v$0);
                          _v$1 !== _p$.t && web.setAttribute(_el$60, "alt", _p$.t = _v$1);
                          _v$10 !== _p$.a && web.setAttribute(_el$61, "href", _p$.a = _v$10);
                          return _p$;
                        }, {
                          e: undefined,
                          t: undefined,
                          a: undefined
                        });
                        return _el$57;
                      })(), (() => {
                        var _el$63 = _tmpl$16();
                        web.insert(_el$63, solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
                          get markdown() {
                            return review.bodyHTML;
                          },
                          switchToIssueish: switchToIssueish,
                          openIssueishLinkInNewTab: openIssueishLinkUrlInNewTab
                        }));
                        return _el$63;
                      })()];
                    }
                  }));
                  return _el$56;
                })();
              }
            }));
            solid.createRenderEffect(() => _el$53.open = props.summarySectionOpen);
            return _el$53;
          }
        });
      }
    }), null);
    web.insert(_el$52, renderReviewCommentThreads, null);
    solid.createRenderEffect(() => web.className(_el$51, refreshButtonClassNames()));
    return _el$42;
  })();
}
web.delegateEvents(["click"]);

module.exports = ReviewsView;
