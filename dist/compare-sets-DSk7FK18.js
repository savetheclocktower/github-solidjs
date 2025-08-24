'use strict';

var _commonjsHelpers = require('./_commonjsHelpers-Cfy8GtE8.js');

var compareSets$1;
var hasRequiredCompareSets;

function requireCompareSets () {
	if (hasRequiredCompareSets) return compareSets$1;
	hasRequiredCompareSets = 1;
	compareSets$1 = function compareSets (oldSet, newSet) {
	  var added = new Set();
	  var retained = new Set();
	  var removed = new Set(oldSet);

	  newSet.forEach(function (item) {
	    if (oldSet.has(item)) {
	      retained.add(item);
	      removed.delete(item);
	    } else {
	      added.add(item);
	    }
	  });

	  return {added: added, retained: retained, removed: removed}
	};
	return compareSets$1;
}

var compareSetsExports = requireCompareSets();
var compareSets = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(compareSetsExports);

exports.compareSets = compareSets;
