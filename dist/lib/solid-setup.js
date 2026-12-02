'use strict';

var web = require('../web.js');
require('../solid.js');

// Configures our bundled copy of Solid. Import this before anything renders.
//
// Other packages may bundle their own copies of Solid. By default, each copy
// "delegates" common events like `click`: it stores a handler on the element
// as `$$click` and listens on `document` for clicks, calling `$$click` on
// whatever was clicked. Every copy uses the same property name, so when two
// copies both have a listener on `document`, every delegated handler runs
// twice: ours and theirs.
//
// `delegateEvents: false` (see `rollup.config.mjs`) stops the compiler from
// delegating handlers written directly on elements in JSX. But Solid's
// runtime separately delegates handlers passed through a spread
// (`{...props}`, `<Dynamic>`) by checking this set. Emptying it makes every
// handler a direct listener on its element. This affects only our bundled
// copy of Solid.
//
// Don't call Solid's `clearDelegatedEvents()` as well: it deletes the
// registry on `document` that other packages' copies of Solid share.
web.DelegatedEvents.clear();
