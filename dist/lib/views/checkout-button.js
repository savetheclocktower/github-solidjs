'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var lib_controllers_prCheckoutController = require('../controllers/pr-checkout-controller.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../models/enableable-operation.js');
require('../../worker-manager.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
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
