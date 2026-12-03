'use strict';

var solid = require('../../solid.js');
var lib_packageConfig = require('../package-config.js');
var lib_hooks_useConfig = require('./use-config.js');
require('../../package-json.js');
require('../atom-environment.js');
require('./use-model-value.js');

/**
 * How long a diff must stay empty before its item closes. File-system events
 * can produce a briefly empty diff that refills (e.g., during `git stash pop`,
 * a checkout, or a rebase), and closing on the first one would lose the item.
 */
const AUTO_CLOSE_DELAY = 1000;
/**
 * When the `closeEmptyChangeItems` setting is on, closes a diff's item once
 * it has had nothing to show for `delay` milliseconds.
 *
 * An item whose first diff is empty stays open, since the user just asked to
 * see it, unless it was restored from a previous session. Once it has shown
 * changes, it closes like any other.
 */
function useAutoCloseWhenEmpty(options) {
  const enabled = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('closeEmptyChangeItems'));
  const delay = options.delay ?? AUTO_CLOSE_DELAY;
  let seenFirstPatch = false;
  let eligible = false;
  let timer = null;
  const cancel = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  solid.onCleanup(cancel);
  const isEmpty = patch => !!patch && !patch.anyPresent();
  solid.createEffect(() => {
    const patch = options.patch();
    const on = !!enabled();
    if (!patch) return;
    if (!seenFirstPatch) {
      seenFirstPatch = true;
      eligible = !isEmpty(patch) || options.wasRestored();
    } else if (!isEmpty(patch)) {
      eligible = true;
    }
    if (!on || !eligible || !isEmpty(patch)) {
      cancel();
      return;
    }
    if (timer === null) {
      timer = setTimeout(() => {
        timer = null;
        // Close only if the diff is still empty and the setting still on.
        if (enabled() && isEmpty(options.patch())) options.close();
      }, delay);
    }
  });
}

exports.AUTO_CLOSE_DELAY = AUTO_CLOSE_DELAY;
exports.useAutoCloseWhenEmpty = useAutoCloseWhenEmpty;
