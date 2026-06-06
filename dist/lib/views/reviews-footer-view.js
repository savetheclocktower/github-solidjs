'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');

var _tmpl$ = /*#__PURE__*/web.template(`<footer class=github-ReviewsFooterView-footer><span class=github-ReviewsFooterView-footerTitle>Reviews</span><span class=github-ReviewsFooterView><span class=github-ReviewsFooterView-commentCount>Resolved <span class=github-ReviewsFooterView-commentsResolved></span> of <span class=github-ReviewsFooterView-totalComments></span> comments</span><progress class=github-ReviewsFooterView-progessBar> comments </progress></span><button class="github-ReviewsFooterView-openReviewsButton btn btn-primary">See reviews</button><a class="github-ReviewsFooterView-reviewChangesButton btn">Start a new review`);
function ReviewsFooterView(props) {
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.firstChild,
      _el$5 = _el$4.firstChild,
      _el$7 = _el$5.nextSibling,
      _el$8 = _el$7.nextSibling,
      _el$1 = _el$8.nextSibling,
      _el$10 = _el$4.nextSibling,
      _el$11 = _el$3.nextSibling,
      _el$12 = _el$11.nextSibling;
    web.insert(_el$7, () => props.commentsResolved);
    web.insert(_el$1, () => props.totalComments);
    web.addEventListener(_el$11, "click", props.openReviews, true);
    solid.createRenderEffect(_p$ => {
      var _v$ = props.totalComments,
        _v$2 = props.pullRequestURL;
      _v$ !== _p$.e && web.setAttribute(_el$10, "max", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$12, "href", _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    solid.createRenderEffect(() => _el$10.value = props.commentsResolved);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = ReviewsFooterView;
