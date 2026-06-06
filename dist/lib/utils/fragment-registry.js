'use strict';

class FragmentRegistry {
  constructor() {
    this.included = new Set();
  }
  include(fragmentName, fragmentDef) {
    if (this.included.has(fragmentName)) {
      return ''; // Already included
    }
    this.included.add(fragmentName);
    return fragmentDef;
  }
  reset() {
    this.included.clear();
  }
}

exports.FragmentRegistry = FragmentRegistry;
