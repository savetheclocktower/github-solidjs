'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var lib_controllers_prCheckoutController = require('../controllers/pr-checkout-controller.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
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
require('os');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('../package-config.js');
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../worker-manager.js');
require('electron');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../utils/console.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<button type=button>`);
function CheckoutButton(props) {
  let buttonText = 'Checkout';
  let buttonTitle = null;
  let extraClassNames = props.class ?? '';
  let disabledStateClassName = '';
  if (!props.checkoutOperation.isEnabled()) {
    buttonTitle = props.checkoutOperation.getMessage();
    const reason = props.checkoutOperation.why();
    if (reason === lib_controllers_prCheckoutController.CHECKOUT_STATES.HIDDEN) {
      return null;
    }
    // @ts-ignore TODO
    buttonText = reason.when({
      current: 'Checked out',
      default: 'Checkout'
    });
    // @ts-ignore TODO
    disabledStateClassName = `${props.classNamePrefix}${reason.when({
      disabled: 'disabled',
      busy: 'busy',
      current: 'current'
    })}`;
  }
  let classNames = index.classnames(extraClassNames, 'btn', 'btn-primary', 'checkoutButton', disabledStateClassName);
  return (() => {
    var _el$ = _tmpl$();
    _el$.$$click = () => props.checkoutOperation.run();
    web.className(_el$, classNames);
    web.setAttribute(_el$, "title", buttonTitle ?? undefined);
    web.insert(_el$, buttonText);
    solid.createRenderEffect(() => _el$.disabled = !props.checkoutOperation.isEnabled());
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = CheckoutButton;
