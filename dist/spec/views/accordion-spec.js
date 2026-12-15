'use strict';

var web = require('../../web.js');
var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_views_accordion = require('../../lib/views/accordion.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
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
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index3.js');
require('../../lib/atom-environment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=custom-child>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=wrong-child>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span>`);
// Its prop types mark the optional components required; the spec omits them.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Accordion = lib_views_accordion;
const CustomChild = () => _tmpl$();
const WrongChild = () => _tmpl$2();
describe('Accordion', () => {
  function build(props = {}) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(Accordion, solid.mergeProps({
      leftTitle: "",
      results: [],
      total: 0,
      isLoading: false
    }, props, {
      get children() {
        return props.children ?? (() => null);
      }
    })));
    let count = selector => container.querySelectorAll(selector).length;
    return {
      container,
      count
    };
  }
  it('renders a left title', () => {
    let {
      container
    } = build({
      leftTitle: 'left'
    });
    spec_helpers.assert.strictEqual(container.querySelector('summary.github-Accordion-header span.github-Accordion--leftTitle').textContent, 'left');
  });
  it('renders a right title', () => {
    let {
      container
    } = build({
      rightTitle: 'right'
    });
    spec_helpers.assert.strictEqual(container.querySelector('summary.github-Accordion-header span.github-Accordion--rightTitle').textContent, 'right');
  });
  it('is initially expanded', () => {
    spec_helpers.assert.isTrue(build().container.querySelector('details.github-Accordion').open);
  });
  it('toggles expansion state on a header click', () => {
    let {
      container
    } = build();
    let event = new MouseEvent('click', {
      bubbles: true,
      cancelable: true
    });
    container.querySelector('.github-Accordion-header').dispatchEvent(event);
    spec_helpers.assert.isFalse(container.querySelector('details.github-Accordion').open);
    spec_helpers.assert.isTrue(event.defaultPrevented);
  });
  describe('while loading', () => {
    it('defaults to rendering no children', () => {
      spec_helpers.assert.strictEqual(build({
        isLoading: true,
        children: WrongChild
      }).count('.wrong-child'), 0);
    });
    it('renders a custom child component', () => {
      let {
        count
      } = build({
        isLoading: true,
        loadingComponent: CustomChild,
        emptyComponent: WrongChild
      });
      spec_helpers.assert.strictEqual(count('.custom-child'), 1);
      spec_helpers.assert.strictEqual(count('.wrong-child'), 0);
    });
  });
  describe('when empty', () => {
    it('defaults to rendering no children', () => {
      spec_helpers.assert.strictEqual(build({
        results: [],
        children: WrongChild
      }).count('.wrong-child'), 0);
    });
    it('renders a custom child component', () => {
      let {
        count
      } = build({
        results: [],
        loadingComponent: WrongChild,
        emptyComponent: CustomChild
      });
      spec_helpers.assert.strictEqual(count('.custom-child'), 1);
      spec_helpers.assert.strictEqual(count('.wrong-child'), 0);
    });
  });
  describe('with results', () => {
    it('renders its child render prop with each', () => {
      let {
        container,
        count
      } = build({
        results: [1, 2, 3],
        total: 3,
        loadingComponent: WrongChild,
        emptyComponent: WrongChild,
        children: each => (() => {
          var _el$3 = _tmpl$();
          web.insert(_el$3, () => String(each));
          return _el$3;
        })()
      });
      spec_helpers.assert.strictEqual(count('.wrong-child'), 0);
      spec_helpers.assert.deepEqual(Array.from(container.querySelectorAll('.custom-child'), el => el.textContent), ['1', '2', '3']);
    });
    it('passes an onClick handler to each item', () => {
      let handler = jasmine.createSpy('handler');
      let {
        container
      } = build({
        results: [1, 2, 3],
        total: 3,
        onClickItem: handler,
        children: each => (() => {
          var _el$4 = _tmpl$3();
          web.insert(_el$4, () => String(each));
          return _el$4;
        })()
      });
      let items = container.querySelectorAll('.github-Accordion-listItem');
      index.fireEvent.click(items[1]);
      spec_helpers.assert.strictEqual(handler.mostRecentCall.args[0], 2);
      index.fireEvent.click(items[2]);
      spec_helpers.assert.strictEqual(handler.mostRecentCall.args[0], 3);
    });
    it('renders a more tile when the results have been truncated', () => {
      let [total, setTotal] = solid.createSignal(3);
      let {
        container
      } = spec_render.renderWithPulsar(() => solid.createComponent(Accordion, {
        leftTitle: "",
        results: [1, 2, 3],
        isLoading: false,
        moreComponent: CustomChild,
        get total() {
          return total();
        },
        children: () => null
      }));
      spec_helpers.assert.isNull(container.querySelector('.custom-child'));
      setTotal(4);
      spec_helpers.assert.isNotNull(container.querySelector('.custom-child'));
    });
  });
});
