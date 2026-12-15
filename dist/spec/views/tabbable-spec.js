'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_tabGroup = require('../../lib/tab-group.js');
var lib_views_tabbable = require('../../lib/views/tabbable.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../lib/atom/atom-text-editor.js');
require('atom');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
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
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/ui/select.js');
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
require('../../index5.js');
require('../../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=example>`);
// Port changes: `makeTabbable(Component)` is now `<TabbableWrapper
// component={…}>` plus the `Tabbable*` shorthands. Dropped: "customizes the
// ref used to register commands" (`rootRefProp` is gone; the wrapper uses the
// component's `ref`), "passes commands to the wrapped component" (the port
// has no `passCommands`), and TabbableSelect's keydown proxying
// (`solid-select` handles its own keys; see `atom/ui/select`).
describe('Tabbable', () => {
  let tabGroup;
  beforeEach(() => {
    tabGroup = new lib_tabGroup();
  });
  describe('with an HTML tag', () => {
    it('renders the tag with tabIndex -1 and passes other props through', () => {
      let {
        container
      } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_tabbable.TabbableInput, {
        tabGroup: tabGroup,
        "class": "other",
        value: "value"
      }));
      let input = container.querySelector('input');
      spec_helpers.assert.strictEqual(input.tabIndex, -1);
      spec_helpers.assert.isTrue(input.classList.contains('other'));
      spec_helpers.assert.strictEqual(input.value, 'value');
    });
    it("doesn't pass its own props to the element", () => {
      let {
        container
      } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_tabbable.TabbableInput, {
        tabGroup: tabGroup,
        autofocus: false
      }));
      let input = container.querySelector('input');
      for (let name of ['tabgroup', 'autofocus']) {
        spec_helpers.assert.isFalse(input.hasAttribute(name), `has a ${name} attribute`);
      }
      spec_helpers.assert.isUndefined(input.tabGroup);
    });
    it('moves focus within the tab group on core:focus-next and core:focus-previous', () => {
      let {
        container
      } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_tabbable.TabbableButton, {
        tabGroup: tabGroup,
        "class": "b"
      }));
      let button = container.querySelector('button.b');
      let focusAfter = spyOn(tabGroup, 'focusAfter');
      let focusBefore = spyOn(tabGroup, 'focusBefore');
      atom.commands.dispatch(button, 'core:focus-next');
      spec_helpers.assert.deepEqual(focusAfter.mostRecentCall.args, [button]);
      atom.commands.dispatch(button, 'core:focus-previous');
      spec_helpers.assert.deepEqual(focusBefore.mostRecentCall.args, [button]);
    });
  });
  describe('with a component', () => {
    function Example(props) {
      return (() => {
        var _el$ = _tmpl$();
        var _ref$ = props.ref;
        typeof _ref$ === "function" ? web.use(_ref$, _el$) : props.ref = _el$;
        solid.createRenderEffect(() => web.setAttribute(_el$, "data-other", props.other));
        return _el$;
      })();
    }
    it('renders the component and passes other props through', () => {
      let {
        container
      } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_tabbable.TabbableWrapper, solid.mergeProps({
        component: Example,
        tabGroup: tabGroup
      }, {
        other: 'value'
      })));
      let div = container.querySelector('.example');
      spec_helpers.assert.strictEqual(div.dataset.other, 'value');
      spec_helpers.assert.strictEqual(div.tabIndex, -1);
    });
  });
  describe('membership in the tab group', () => {
    it('adds the element, then removes it on unmount', () => {
      let [shown, setShown] = solid.createSignal(true);
      let {
        container
      } = spec_render.renderWithPulsar(() => solid.createComponent(solid.Show, {
        get when() {
          return shown();
        },
        get children() {
          return solid.createComponent(lib_views_tabbable.TabbableButton, {
            tabGroup: tabGroup
          });
        }
      }));
      let button = container.querySelector('button');
      spec_helpers.assert.isTrue(tabGroup.hasElement(button));
      setShown(false);
      spec_helpers.assert.isFalse(tabGroup.hasElement(button));
    });
    it('keeps the order of the remaining elements after one unmounts', () => {
      let [middle, setMiddle] = solid.createSignal(true);
      let {
        container
      } = spec_render.renderWithPulsar(() => [solid.createComponent(lib_views_tabbable.TabbableButton, {
        tabGroup: tabGroup,
        "class": "first"
      }), solid.createComponent(solid.Show, {
        get when() {
          return middle();
        },
        get children() {
          return solid.createComponent(lib_views_tabbable.TabbableButton, {
            tabGroup: tabGroup,
            "class": "middle"
          });
        }
      }), solid.createComponent(lib_views_tabbable.TabbableButton, {
        tabGroup: tabGroup,
        "class": "last"
      })]);
      let first = container.querySelector('.first');
      let last = container.querySelector('.last');
      setMiddle(false);
      spec_helpers.assert.strictEqual(tabGroup.after(first), last);
      spec_helpers.assert.strictEqual(tabGroup.before(last), first);
    });
    it('makes the element the autofocus target when asked', () => {
      let {
        container
      } = spec_render.renderWithPulsar(() => [solid.createComponent(lib_views_tabbable.TabbableButton, {
        tabGroup: tabGroup,
        "class": "a"
      }), solid.createComponent(lib_views_tabbable.TabbableButton, {
        tabGroup: tabGroup,
        "class": "b",
        autofocus: true
      })]);
      spec_helpers.assert.strictEqual(tabGroup.autofocusTarget, container.querySelector('.b'));
    });
  });
  describe('TabbableSelect', () => {
    it('joins the tab group', () => {
      let {
        container
      } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_tabbable.TabbableSelect, {
        tabGroup: tabGroup,
        options: ['a', 'b']
      }));
      let input = container.querySelector('input');
      spec_helpers.assert.isNotNull(input);
      spec_helpers.assert.isTrue([...tabGroup.nodesByElement.keys()].some(el => el === input || el.contains(input)), 'some element of the select is in the tab group');
    });
  });
});
