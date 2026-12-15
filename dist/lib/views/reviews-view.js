'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../atom/atom-text-editor.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_atom_tooltip = require('../atom/tooltip.js');
var lib_models_commentPosition = require('../models/comment-position.js');
var lib_models_reviewState = require('../models/review-state.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_controllers_prCheckoutController = require('../controllers/pr-checkout-controller.js');
var lib_helpers = require('../../helpers.js');
var lib_packageConfig = require('../package-config.js');
var lib_views_actionableReviewView = require('./actionable-review-view.js');
var lib_views_checkoutButton = require('./checkout-button.js');
var lib_views_githubDotcomMarkdown = require('./github-dotcom-markdown.js');
var lib_views_issueishLink = require('./issueish-link.js');
var lib_views_patchPreviewView = require('./patch-preview-view.js');
var lib_views_reviewCommentView = require('./review-comment-view.js');
var lib_views_timeAgo = require('./time-ago.js');
require('../../_commonjsHelpers.js');
require('atom');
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
require('../../event-kit.js');
require('../../package-json.js');
require('../models/author.js');
require('../atom-environment.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../models/patch/file.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../mutations/add-reaction.js');
require('../../index3.js');
require('../../use-github-client.js');
require('../../console.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('./offline-view.js');
require('../mutations/remove-reaction.js');
require('./emoji-reactions-view.js');
require('../controllers/reaction-picker-controller.js');
require('./reaction-picker-view.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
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
require('./git-timings-view.js');
require('../atom/menu-context.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../queries/keys.js');
require('../items/user-mention-tooltip-item.js');
require('../items/issueish-detail-item.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../../moment.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

var _tmpl$ = /*#__PURE__*/web.template(`<span class="github-Review-authorAssociationBadge badge">`),
  _tmpl$2 = /*#__PURE__*/web.template(`<main class=github-Review-comments><div>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-Review-resolvedText>conversation was marked as resolved by @`),
  _tmpl$4 = /*#__PURE__*/web.template(`<footer class=github-Review-footer><button class="github-Review-replyButton btn btn-primary"title="Add your comment">Comment`),
  _tmpl$5 = /*#__PURE__*/web.template(`<button class="github-Review-resolveButton btn icon icon-check"title="Unresolve conversation">Unresolve conversation`),
  _tmpl$6 = /*#__PURE__*/web.template(`<button class="github-Review-resolveButton btn icon icon-check"title="Resolve conversation">Resolve conversation`),
  _tmpl$7 = /*#__PURE__*/web.template(`<span class=github-Review-edited>&nbsp;•&nbsp;<a class=github-Review-edited>edited`),
  _tmpl$8 = /*#__PURE__*/web.template(`<span class=github-Review-path>`),
  _tmpl$9 = /*#__PURE__*/web.template(`<details><summary class=github-Review-reference><span class=github-Review-file></span><span class=github-Review-lineNr></span><img class=github-Review-referenceAvatar></summary><nav class=github-Review-nav><button>Jump To File</button><button>Open Diff`),
  _tmpl$0 = /*#__PURE__*/web.template(`<main class=github-Reviews-container>`),
  _tmpl$1 = /*#__PURE__*/web.template(`<details class="github-Reviews-section resolved-comments"open><summary class=github-Reviews-header><span class=github-Reviews-title>Resolved</span></summary><main class=github-Reviews-container>`),
  _tmpl$10 = /*#__PURE__*/web.template(`<details class="github-Reviews-section comments"><summary class=github-Reviews-header><span class=github-Reviews-title>Comments</span><span class=github-Reviews-progress><span class=github-Reviews-count>Resolved <span class=github-Reviews-countNr></span> of <span class=github-Reviews-countNr></span></span><progress class=github-Reviews-progessBar>`),
  _tmpl$11 = /*#__PURE__*/web.template(`<div class=github-Reviews-emptyState><img src=atom://github/img/mona.svg alt="Mona the octocat in spaaaccee"class=github-Reviews-emptyImg><div class=github-Reviews-emptyText>pull request has no reviews</div><button class="github-Reviews-emptyCallToActionButton btn"><a>Start a new review`),
  _tmpl$12 = /*#__PURE__*/web.template(`<details class="github-Reviews-section summaries"><summary class=github-Reviews-header><span class=github-Reviews-title>Summaries</span></summary><main class=github-Reviews-container>`),
  _tmpl$13 = /*#__PURE__*/web.template(`<div class=github-Reviews><header class=github-Reviews-topHeader><span class="icon icon-comment-discussion"></span><span class=github-Reviews-headerTitle>Reviews for&nbsp;<span class=github-Reviews-clickable>/<!>#</span></span><button></button></header><div class=github-Reviews-list>`),
  _tmpl$14 = /*#__PURE__*/web.template(`<div class=github-ReviewSummary>`),
  _tmpl$15 = /*#__PURE__*/web.template(`<header class=github-Review-header><div class=github-Review-header-authorData><span></span><img class=github-ReviewSummary-avatar><a class=github-ReviewSummary-username></a><span class=github-ReviewSummary-type>`),
  _tmpl$16 = /*#__PURE__*/web.template(`<main class=github-ReviewSummary-comment>`);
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
  // `!= null`: the controller passes `undefined` when nothing is posting.
  let isPosting = () => props.postingToThreadID != null;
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
  const openFile = event => {
    if (props.checkoutOperation.isEnabled()) return;
    let target = event.currentTarget;
    if (!(target instanceof HTMLElement)) return;
    if (!target.dataset.path || !target.dataset.line) return;
    props.openFile(target.dataset.path, parseInt(target.dataset.line, 10));
  };
  const openDiff = event => {
    let target = event.currentTarget;
    if (!(target instanceof HTMLElement)) return;
    if (!target.dataset.path) return;
    props.openDiff(target.dataset.path, parseInt(target.dataset.line ?? '1', 10));
  };
  const switchToIssueish = async (owner, name, number) => {
    await props.openIssueish(owner, name, number);
  };
  const openIssueishLinkInNewTab = event => {
    if (!lib_helpers.eventHasElementTarget(event) || !event.target.dataset.url) {
      throw new Error('Impossible');
    }
    return openIssueishLinkUrlInNewTab(event.target.dataset.url);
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
    return props.addSingleComment(body, thread.id, lastComment.id, {
      didSubmitComment,
      didFailComment
    });
  };
  const submitCurrentComment = event => {
    // The command comes from the focused editor; find the reply box it's in.
    let target = event.target instanceof Element ? event.target : null;
    let reply = target?.closest('.github-Review-reply');
    let threadID = reply?.dataset.threadId;
    if (!threadID) return null;
    let entry = props.commentThreads.find(each => each.thread.id === threadID);
    if (!entry) return null;
    let replyEditor = replyEditors.get(threadID);
    return submitReply(replyEditor, entry.thread, lib_helpers.last(entry.comments));
  };
  const getTranslatedPosition = (rootComment, diffSide) => {
    const translations = props.commentTranslations;
    if (translations === null) return {
      lineNumber: null,
      positionText: ''
    };
    if (rootComment.position === null && rootComment.line === null) {
      return {
        lineNumber: null,
        positionText: 'outdated'
      };
    }
    const lineNumber = lib_models_commentPosition.localLineForComment(rootComment, diffSide, translations?.get(path__namespace.normalize(rootComment.path)), {
      // `why()` is only defined for a disabled operation; an enabled
      // checkout means the pull request isn't checked out.
      applyLocalChanges: !props.checkoutOperation.isEnabled() && props.checkoutOperation.why() === lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT
    });
    return {
      lineNumber,
      positionText: lineNumber ? String(lineNumber) : ''
    };
  };
  const resolveOrUnresolveThread = async thread => {
    if (thread.isResolved) {
      await props.unresolveThread(thread);
    } else {
      await props.resolveThread(thread);
    }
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
  const refresh = async () => {
    if (isRefreshing()) return;
    setIsRefreshing(true);
    try {
      await props.refetch();
    } finally {
      setIsRefreshing(false);
    }
  };
  const [refRoot, setRefRoot] = solid.createSignal();
  const refreshButtonClassNames = () => index.cx('github-Reviews-headerButton github-Reviews-headerButton--refresh github-Reviews-clickable icon icon-repo-sync', {
    refreshing: isRefreshing()
  });
  const renderThread = ({
    thread,
    comments
  }) => {
    let replyEditor = () => replyEditors.get(thread.id);
    let setReplyEditor = editor => {
      replyEditors.set(thread.id, editor);
    };
    let hasComments = comments.length > 0;
    let lastComment = hasComments ? lib_helpers.last(comments) : null;
    return [(() => {
      var _el$2 = _tmpl$2(),
        _el$3 = _el$2.firstChild;
      web.insert(_el$2, solid.createComponent(solid.For, {
        each: comments,
        children: comment => {
          return solid.createComponent(lib_views_reviewCommentView, {
            comment: comment,
            get openIssueish() {
              return props.openIssueish;
            },
            openIssueishLinkInNewTab: openIssueishLinkInNewTab,
            renderEditedLink: renderEditedLink,
            renderAuthorAssociation: renderAuthorAssociation,
            get isPosting() {
              return isPosting();
            },
            get updateComment() {
              return props.updateComment;
            },
            get deleteComment() {
              return props.deleteComment;
            }
          });
        }
      }), _el$3);
      web.insert(_el$3, solid.createComponent(lib_atom_atomTextEditor.default, {
        placeholderText: "Reply...",
        lineNumberGutterVisible: false,
        softWrapped: true,
        autoHeight: true,
        get readOnly() {
          return isPosting();
        },
        refModel: setReplyEditor
      }));
      solid.createRenderEffect(_p$ => {
        var _v$ = index.cx('github-Review-reply', {
            'github-Review-reply--disabled': isPosting()
          }),
          _v$2 = thread.id;
        _v$ !== _p$.e && web.className(_el$3, _p$.e = _v$);
        _v$2 !== _p$.t && web.setAttribute(_el$3, "data-thread-id", _p$.t = _v$2);
        return _p$;
      }, {
        e: undefined,
        t: undefined
      });
      return _el$2;
    })(), solid.createComponent(solid.Show, {
      get when() {
        return thread.isResolved;
      },
      get children() {
        var _el$4 = _tmpl$3();
          _el$4.firstChild;
        web.insert(_el$4, () => thread.resolvedBy?.login ?? '(unknown)', null);
        return _el$4;
      }
    }), (() => {
      var _el$6 = _tmpl$4(),
        _el$7 = _el$6.firstChild;
      _el$7.addEventListener("click", () => submitReply(replyEditor(), thread, lastComment));
      web.insert(_el$6, () => renderResolveButton(thread), null);
      solid.createRenderEffect(() => _el$7.disabled = isPosting());
      return _el$6;
    })()];
  };
  const renderResolveButton = thread => {
    if (thread.isResolved) {
      return (() => {
        var _el$8 = _tmpl$5();
        _el$8.addEventListener("click", () => resolveOrUnresolveThread(thread));
        return _el$8;
      })();
    } else {
      return (() => {
        var _el$9 = _tmpl$6();
        _el$9.addEventListener("click", () => resolveOrUnresolveThread(thread));
        return _el$9;
      })();
    }
  };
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
  const renderReviewCommentThread = commentThread => {
    const {
      comments,
      thread
    } = commentThread;
    const rootComment = comments[0];
    if (!rootComment) {
      return null;
    }
    let refSetter = el => {
      threadHolders.set(thread.id, el);
    };
    let nativePath = lib_helpers.toNativePathSep(rootComment.path);
    let {
      dir,
      base
    } = path__namespace.parse(nativePath);
    let {
      lineNumber,
      positionText
    } = getTranslatedPosition(rootComment, thread.diffSide);
    const jumpToFileDisabledLabel = 'Checkout pull request to enable Jump To File.';
    const elementId = `review-thread-${thread.id}`;
    const navButtonClasses = ['github-Review-navButton', 'icon', {
      outdated: !lineNumber
    }];
    const openFileClasses = index.cx('icon-code', ...navButtonClasses);
    const openDiffClasses = index.cx('icon-diff', ...navButtonClasses);
    // Accessors, so that opening or highlighting a thread updates just that
    // thread instead of rebuilding them all.
    const isOpen = () => props.threadIDsOpen.has(thread.id);
    const isHighlighted = () => props.highlightedThreadIDs.has(thread.id);
    const toggle = event => {
      event.preventDefault();
      event.stopPropagation();
      if (isOpen()) {
        props.hideThreadID(thread.id);
      } else {
        props.showThreadID(thread.id);
      }
    };
    let refJumpToFileButton;
    const author = rootComment.author || lib_helpers.GHOST_USER;
    return (() => {
      var _el$11 = _tmpl$9(),
        _el$12 = _el$11.firstChild,
        _el$14 = _el$12.firstChild,
        _el$15 = _el$14.nextSibling,
        _el$16 = _el$15.nextSibling,
        _el$17 = _el$12.nextSibling,
        _el$18 = _el$17.firstChild,
        _el$19 = _el$18.nextSibling;
      var _ref$ = refSetter;
      typeof _ref$ === "function" ? web.use(_ref$, _el$11) : refSetter = _el$11;
      web.setAttribute(_el$11, "id", elementId);
      _el$12.addEventListener("click", toggle);
      web.insert(_el$12, solid.createComponent(solid.Show, {
        when: dir,
        get children() {
          var _el$13 = _tmpl$8();
          web.insert(_el$13, dir);
          return _el$13;
        }
      }), _el$14);
      web.insert(_el$14, () => dir ? path__namespace.sep : '', null);
      web.insert(_el$14, base, null);
      web.insert(_el$15, positionText);
      web.insert(_el$12, solid.createComponent(lib_views_timeAgo, {
        "class": "github-Review-referenceTimeAgo",
        get time() {
          return rootComment.createdAt;
        },
        displayStyle: "short"
      }), null);
      var _ref$2 = refJumpToFileButton;
      typeof _ref$2 === "function" ? web.use(_ref$2, _el$18) : refJumpToFileButton = _el$18;
      _el$18.addEventListener("click", openFile);
      web.className(_el$18, openFileClasses);
      web.setAttribute(_el$18, "data-path", nativePath);
      web.setAttribute(_el$18, "data-line", lineNumber);
      _el$19.addEventListener("click", openDiff);
      web.className(_el$19, openDiffClasses);
      web.setAttribute(_el$19, "data-path", nativePath);
      web.insert(_el$17, solid.createComponent(solid.Show, {
        get when() {
          return props.checkoutOperation.isEnabled();
        },
        get children() {
          return solid.createComponent(lib_atom_tooltip, {
            target: refJumpToFileButton,
            title: jumpToFileDisabledLabel,
            showDelay: 200
          });
        }
      }), null);
      web.insert(_el$11, solid.createComponent(solid.Show, {
        get when() {
          return rootComment.position !== null;
        },
        get children() {
          return solid.createComponent(lib_views_patchPreviewView, {
            get multiFilePatch() {
              return props.multiFilePatch;
            },
            fileName: nativePath,
            get diffRow() {
              return rootComment.position;
            },
            get maxRowCount() {
              return props.contextLines;
            }
          });
        }
      }), null);
      web.insert(_el$11, () => renderThread({
        thread,
        comments
      }), null);
      solid.createRenderEffect(_p$ => {
        var _v$3 = index.cx('github-Review', {
            resolved: thread.isResolved,
            'github-Review--highlight': isHighlighted()
          }),
          _v$4 = isOpen(),
          _v$5 = author.avatarUrl,
          _v$6 = author.login,
          _v$7 = props.checkoutOperation.isEnabled(),
          _v$8 = rootComment.position;
        _v$3 !== _p$.e && web.className(_el$11, _p$.e = _v$3);
        _v$4 !== _p$.t && (_el$11.open = _p$.t = _v$4);
        _v$5 !== _p$.a && web.setAttribute(_el$16, "src", _p$.a = _v$5);
        _v$6 !== _p$.o && web.setAttribute(_el$16, "alt", _p$.o = _v$6);
        _v$7 !== _p$.i && (_el$18.disabled = _p$.i = _v$7);
        _v$8 !== _p$.n && web.setAttribute(_el$19, "data-line", _p$.n = _v$8);
        return _p$;
      }, {
        e: undefined,
        t: undefined,
        a: undefined,
        o: undefined,
        i: undefined,
        n: undefined
      });
      return _el$11;
    })();
  };
  const resolvedThreads = () => props.commentThreads.filter(pair => pair.thread.isResolved);
  const unresolvedThreads = () => props.commentThreads.filter(pair => !pair.thread.isResolved);
  const renderReviewCommentThreads = () => {
    let commentThreads = props.commentThreads;
    if (commentThreads.length === 0) return null;
    const toggleComments = event => {
      event.preventDefault();
      if (props.commentSectionOpen) {
        props.hideComments();
      } else {
        props.showComments();
      }
    };
    return (() => {
      var _el$20 = _tmpl$10(),
        _el$21 = _el$20.firstChild,
        _el$22 = _el$21.firstChild,
        _el$23 = _el$22.nextSibling,
        _el$24 = _el$23.firstChild,
        _el$25 = _el$24.firstChild,
        _el$27 = _el$25.nextSibling,
        _el$28 = _el$27.nextSibling,
        _el$31 = _el$28.nextSibling,
        _el$32 = _el$24.nextSibling;
      _el$21.addEventListener("click", toggleComments);
      web.insert(_el$27, () => resolvedThreads().length);
      web.insert(_el$31, () => resolvedThreads().length + unresolvedThreads().length);
      web.insert(_el$20, solid.createComponent(solid.Show, {
        get when() {
          return unresolvedThreads().length > 0;
        },
        get children() {
          var _el$33 = _tmpl$0();
          web.insert(_el$33, solid.createComponent(solid.For, {
            get each() {
              return unresolvedThreads();
            },
            children: renderReviewCommentThread
          }));
          return _el$33;
        }
      }), null);
      web.insert(_el$20, solid.createComponent(solid.Show, {
        get when() {
          return resolvedThreads().length > 0;
        },
        get children() {
          var _el$34 = _tmpl$1(),
            _el$35 = _el$34.firstChild,
            _el$36 = _el$35.nextSibling;
          web.insert(_el$36, solid.createComponent(solid.For, {
            get each() {
              return resolvedThreads();
            },
            children: renderReviewCommentThread
          }));
          return _el$34;
        }
      }), null);
      solid.createRenderEffect(_p$ => {
        var _v$9 = props.commentSectionOpen,
          _v$0 = resolvedThreads().length + unresolvedThreads().length;
        _v$9 !== _p$.e && (_el$20.open = _p$.e = _v$9);
        _v$0 !== _p$.t && web.setAttribute(_el$32, "max", _p$.t = _v$0);
        return _p$;
      }, {
        e: undefined,
        t: undefined
      });
      solid.createRenderEffect(() => _el$32.value = resolvedThreads().length);
      return _el$20;
    })();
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
      get target() {
        return refRoot();
      },
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('more-context');
          },
          get callback() {
            return props.moreContext;
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('less-context');
          },
          get callback() {
            return props.lessContext;
          }
        })];
      }
    }), _el$43);
    web.insert(_el$42, solid.createComponent(lib_atom_commands.default, {
      get target() {
        return refRoot();
      },
      get children() {
        return solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('submit-comment');
          },
          callback: submitCurrentComment
        });
      }
    }), _el$43);
    _el$47.addEventListener("click", () => props.openPR());
    web.insert(_el$47, () => props.owner, _el$48);
    web.insert(_el$47, () => props.repo, _el$50);
    web.insert(_el$47, () => props.number, null);
    _el$51.addEventListener("click", refresh);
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
            _el$54.addEventListener("click", toggleSummaries);
            web.insert(_el$55, solid.createComponent(solid.For, {
              get each() {
                return props.summaries;
              },
              children: review => {
                let {
                  icon,
                  copy
                } = lib_models_reviewState.iconAndCopyForReviewState(review.state);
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
                          onClick: event => showActionsMenu(event, review, author)
                        }), null);
                        solid.createRenderEffect(_p$ => {
                          var _v$1 = author.avatarUrl,
                            _v$10 = author.login,
                            _v$11 = author.url;
                          _v$1 !== _p$.e && web.setAttribute(_el$60, "src", _p$.e = _v$1);
                          _v$10 !== _p$.t && web.setAttribute(_el$60, "alt", _p$.t = _v$10);
                          _v$11 !== _p$.a && web.setAttribute(_el$61, "href", _p$.a = _v$11);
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
                          get html() {
                            return review.bodyHTML;
                          },
                          switchToIssueish: switchToIssueish,
                          openIssueishLinkInNewTab: openIssueishLinkUrlInNewTab
                        }), null);
                        web.insert(_el$63, solid.createComponent(lib_controllers_emojiReactionsController.default, {
                          reactable: review
                        }), null);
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

module.exports = ReviewsView;
