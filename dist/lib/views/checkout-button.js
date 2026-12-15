'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_controllers_prCheckoutController = require('../controllers/pr-checkout-controller.js');
require('../../_commonjsHelpers.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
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
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../graphql/index.js');
require('../../graphql.web.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button type=button>`);
function CheckoutButton(props) {
  // Everything follows the operation, which changes as a checkout proceeds.
  const reason = () => props.checkoutOperation.isEnabled() ? null : props.checkoutOperation.why();
  const buttonText = () => reason()?.when({
    current: 'Checked out',
    default: 'Checkout'
  }) ?? 'Checkout';
  const stateClassName = () => {
    let r = reason();
    if (!r) return '';
    return `${props.classNamePrefix}${r.when({
      disabled: 'disabled',
      busy: 'busy',
      current: 'current',
      default: ''
    })}`;
  };
  return solid.createComponent(solid.Show, {
    get when() {
      return reason() !== lib_controllers_prCheckoutController.CHECKOUT_STATES.HIDDEN;
    },
    get children() {
      var _el$ = _tmpl$();
      _el$.addEventListener("click", () => props.checkoutOperation.run());
      web.insert(_el$, buttonText);
      solid.createRenderEffect(_p$ => {
        var _v$ = index.cx(props.class, 'btn', 'btn-primary', 'checkoutButton', stateClassName()),
          _v$2 = !!reason(),
          _v$3 = reason() ? props.checkoutOperation.getMessage() : undefined;
        _v$ !== _p$.e && web.className(_el$, _p$.e = _v$);
        _v$2 !== _p$.t && (_el$.disabled = _p$.t = _v$2);
        _v$3 !== _p$.a && web.setAttribute(_el$, "title", _p$.a = _v$3);
        return _p$;
      }, {
        e: undefined,
        t: undefined,
        a: undefined
      });
      return _el$;
    }
  });
}

module.exports = CheckoutButton;
