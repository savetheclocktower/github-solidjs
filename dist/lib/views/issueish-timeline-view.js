'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_views_timelineItems_commitCommentThreadView = require('./timeline-items/commit-comment-thread-view.js');
var lib_views_timelineItems_commitsView = require('./timeline-items/commits-view.js');
var lib_views_timelineItems_crossReferencedEventsView = require('./timeline-items/cross-referenced-events-view.js');
var lib_views_timelineItems_headRefForcePushedEventView = require('./timeline-items/head-ref-force-pushed-event-view.js');
var lib_views_timelineItems_issueCommentView = require('./timeline-items/issue-comment-view.js');
var lib_views_timelineItems_mergedEventView = require('./timeline-items/merged-event-view.js');
var lib_views_timelineItems_pullRequestReviewView = require('./timeline-items/pull-request-review-view.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('./timeline-items/commit-comment-view.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('./github-dotcom-markdown.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../items/issueish-tooltip-item.js');
require('../../index3.js');
require('../containers/issueish-tooltip-container.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('./offline-view.js');
require('../queries/keys.js');
require('../items/user-mention-tooltip-item.js');
require('./issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('./time-ago.js');
require('../../moment.js');
require('./timeline-items/commit-view.js');
require('./timeline-items/cross-referenced-event-view.js');
require('./issueish-badge.js');
require('../models/review-state.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-PrTimeline-loadMore><button class="github-PrTimeline-loadMoreButton btn">`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-PrTimeline>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=timeline-item>`);
const KNOWN_TYPES = new Set(['CrossReferencedEvent', 'HeadRefForcePushedEvent', 'IssueComment', 'MergedEvent', 'PullRequestCommit', 'PullRequestCommitCommentThread', 'PullRequestReview']);
function IssueishTimelineView(props) {
  // Consecutive items of one type render as a group (e.g. "pushed 3 commits").
  const groups = solid.createMemo(() => {
    const result = [];
    for (const edge of props.edges) {
      const node = edge.node;
      if (!node) continue;
      if (!KNOWN_TYPES.has(node.__typename)) {
        console.warn(`Unrecognized timeline event type: ${node.__typename}`);
        continue;
      }
      const last = result[result.length - 1];
      if (last?.type === node.__typename) {
        last.nodes.push(node);
      } else {
        result.push({
          type: node.__typename,
          key: edge.cursor,
          nodes: [node]
        });
      }
    }
    console.log('[???] GROUPS:', result);
    return result;
  });
  return (() => {
    var _el$ = _tmpl$2();
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return groups();
      },
      children: group => solid.createComponent(solid.Switch, {
        get children() {
          return [solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'PullRequestReview' && props.openReviews;
            },
            children: openReviews => solid.createComponent(solid.For, {
              get each() {
                return group.nodes;
              },
              children: item => solid.createComponent(lib_views_timelineItems_pullRequestReviewView.default, {
                item: item,
                get openReviews() {
                  return openReviews();
                },
                get switchToIssueish() {
                  return props.switchToIssueish;
                }
              })
            })
          }), solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'PullRequestCommit';
            },
            get children() {
              return solid.createComponent(lib_views_timelineItems_commitsView.default, {
                get nodes() {
                  return group.nodes;
                },
                get onBranch() {
                  return props.onBranch ?? false;
                },
                get openCommit() {
                  return props.openCommit ?? (() => {});
                }
              });
            }
          }), solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'IssueComment';
            },
            get children() {
              return solid.createComponent(solid.For, {
                get each() {
                  return group.nodes;
                },
                children: item => solid.createComponent(lib_views_timelineItems_issueCommentView.default, {
                  item: item,
                  get switchToIssueish() {
                    return props.switchToIssueish;
                  }
                })
              });
            }
          }), solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'PullRequestCommitCommentThread';
            },
            get children() {
              return solid.createComponent(solid.For, {
                get each() {
                  return group.nodes;
                },
                children: item => solid.createComponent(lib_views_timelineItems_commitCommentThreadView.default, {
                  item: item,
                  get switchToIssueish() {
                    return props.switchToIssueish;
                  }
                })
              });
            }
          }), solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'MergedEvent';
            },
            get children() {
              var _el$4 = _tmpl$3();
              web.insert(_el$4, solid.createComponent(solid.For, {
                get each() {
                  return group.nodes;
                },
                children: item => solid.createComponent(lib_views_timelineItems_mergedEventView.default, {
                  item: item
                })
              }));
              return _el$4;
            }
          }), solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'HeadRefForcePushedEvent' && props.issueish;
            },
            children: issueish => (() => {
              var _el$5 = _tmpl$3();
              web.insert(_el$5, solid.createComponent(solid.For, {
                get each() {
                  return group.nodes;
                },
                children: item => solid.createComponent(lib_views_timelineItems_headRefForcePushedEventView.default, {
                  item: item,
                  get issueish() {
                    return issueish();
                  }
                })
              }));
              return _el$5;
            })()
          }), solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'CrossReferencedEvent';
            },
            get children() {
              return solid.createComponent(lib_views_timelineItems_crossReferencedEventsView.default, {
                get nodes() {
                  return group.nodes;
                }
              });
            }
          })];
        }
      })
    }), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.hasMore;
      },
      get children() {
        var _el$2 = _tmpl$(),
          _el$3 = _el$2.firstChild;
        _el$3.$$click = () => props.loadMore();
        web.insert(_el$3, solid.createComponent(solid.Show, {
          get when() {
            return props.isLoadingMore;
          },
          fallback: "Load More",
          get children() {
            return solid.createComponent(lib_atom_octicon, {
              icon: "ellipsis"
            });
          }
        }));
        solid.createRenderEffect(() => _el$3.disabled = props.isLoadingMore);
        return _el$2;
      }
    }), null);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = IssueishTimelineView;
