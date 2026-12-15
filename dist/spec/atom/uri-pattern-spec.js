'use strict';

var lib_atom_uriPattern = require('../../lib/atom/uri-pattern.js');
var spec_helpers = require('../helpers.js');
require('url');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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

describe('URIPattern', () => {
  describe('exact', () => {
    let exact;
    beforeEach(() => {
      exact = new lib_atom_uriPattern.default('atom-github://exact/match');
    });
    it('matches exact URIs', () => {
      spec_helpers.assert.isTrue(exact.matches('atom-github://exact/match').ok());
      spec_helpers.assert.isTrue(exact.matches('atom-github://exact/match/').ok());
    });
    it('does not match any other URIs', () => {
      spec_helpers.assert.isFalse(exact.matches('atom-github://exactbutnot').ok());
      spec_helpers.assert.isFalse(exact.matches('atom-github://exact').ok());
      spec_helpers.assert.isFalse(exact.matches('https://exact').ok());
      spec_helpers.assert.isFalse(exact.matches('atom-github://exact/but/not').ok());
      spec_helpers.assert.isFalse(exact.matches('atom-github://exact/match?no=no').ok());
    });
    it('does not match undefined or null', () => {
      spec_helpers.assert.isFalse(exact.matches(undefined).ok());
      spec_helpers.assert.isFalse(exact.matches(null).ok());
    });
    it('matches username and password', () => {
      const pattern = new lib_atom_uriPattern.default('proto://user:pass@host/some/path');
      spec_helpers.assert.isTrue(pattern.matches('proto://user:pass@host/some/path').ok());
      spec_helpers.assert.isFalse(pattern.matches('proto://other:pass@host/some/path').ok());
      spec_helpers.assert.isFalse(pattern.matches('proto://user:wrong@host/some/path').ok());
    });
    it('matches a hash', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host/foo#exact');
      spec_helpers.assert.isTrue(pattern.matches('proto://host/foo#exact').ok());
      spec_helpers.assert.isFalse(pattern.matches('proto://host/foo#nope').ok());
    });
    it('escapes and unescapes dashes', () => {
      spec_helpers.assert.isTrue(new lib_atom_uriPattern.default('atom-github://with-many-dashes').matches('atom-github://with-many-dashes').ok());
    });
  });
  describe('parameter placeholders', () => {
    // Port change: the original (legacy `url.parse`) supported protocol
    // placeholders. WHATWG `URL` rejects the dash-escaped scheme.
    it('rejects a protocol placeholder', () => {
      spyOn(console, 'error');
      spec_helpers.assert.throws(() => new lib_atom_uriPattern.default('{proto}://host/some/path'), /Invalid URL/);
    });
    it('matches an auth username placeholder', () => {
      const pattern = new lib_atom_uriPattern.default('proto://{user}@host/some/path');
      const m = pattern.matches('proto://me@host/some/path');
      spec_helpers.assert.isTrue(m.ok());
      spec_helpers.assert.deepEqual(m.getParams(), {
        user: 'me'
      });
    });
    it('matches an auth password placeholder', () => {
      const pattern = new lib_atom_uriPattern.default('proto://me:{password}@host/some/path');
      const m = pattern.matches('proto://me:swordfish@host/some/path');
      spec_helpers.assert.isTrue(m.ok());
      spec_helpers.assert.deepEqual(m.getParams(), {
        password: 'swordfish'
      });
    });
    it('matches a hostname placeholder', () => {
      const pattern = new lib_atom_uriPattern.default('proto://{host}/some/path');
      const m = pattern.matches('proto://somewhere.com/some/path');
      spec_helpers.assert.isTrue(m.ok());
      spec_helpers.assert.deepEqual(m.getParams(), {
        host: 'somewhere.com'
      });
    });
    it('matches each path placeholder to one path segment', () => {
      const pattern = new lib_atom_uriPattern.default('atom-github://base/exact/{id}');
      const m0 = pattern.matches('atom-github://base/exact/0');
      spec_helpers.assert.isTrue(m0.ok());
      spec_helpers.assert.deepEqual(m0.getParams(), {
        id: '0'
      });
      const m1 = pattern.matches('atom-github://base/exact/1');
      spec_helpers.assert.isTrue(m1.ok());
      spec_helpers.assert.deepEqual(m1.getParams(), {
        id: '1'
      });
      spec_helpers.assert.isFalse(pattern.matches('atom-github://base/exact/0/more').ok());
    });
    it('does not match if the expected path segment is absent', () => {
      const pattern = new lib_atom_uriPattern.default('atom-github://base/exact/{id}');
      spec_helpers.assert.isFalse(pattern.matches('atom-github://base/exact/').ok());
    });
    it('matches multiple path segments with a splat', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host/root/{rest...}');
      const m0 = pattern.matches('proto://host/root');
      spec_helpers.assert.isTrue(m0.ok());
      spec_helpers.assert.deepEqual(m0.getParams(), {
        rest: []
      });
      const m1 = pattern.matches('proto://host/root/a');
      spec_helpers.assert.isTrue(m1.ok());
      spec_helpers.assert.deepEqual(m1.getParams(), {
        rest: ['a']
      });
      const m2 = pattern.matches('proto://host/root/a/b/c');
      spec_helpers.assert.isTrue(m2.ok());
      spec_helpers.assert.deepEqual(m2.getParams(), {
        rest: ['a', 'b', 'c']
      });
    });
    it('matches a query string placeholder', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host?p0={zero}&p1={one}');
      const m0 = pattern.matches('proto://host?p0=aaa&p1=bbb');
      spec_helpers.assert.isTrue(m0.ok());
      spec_helpers.assert.deepEqual(m0.getParams(), {
        zero: 'aaa',
        one: 'bbb'
      });
      const m1 = pattern.matches('proto://host?p1=no&p0=yes');
      spec_helpers.assert.isTrue(m1.ok());
      spec_helpers.assert.deepEqual(m1.getParams(), {
        zero: 'yes',
        one: 'no'
      });
      const m2 = pattern.matches('proto://host?p0=&p1=');
      spec_helpers.assert.isTrue(m2.ok());
      spec_helpers.assert.deepEqual(m2.getParams(), {
        zero: '',
        one: ''
      });
      spec_helpers.assert.isFalse(pattern.matches('proto://host?p0=no').ok());
    });
    it('does not match a single query string parameter against multiple occurrences', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host?p={single}');
      spec_helpers.assert.isFalse(pattern.matches('proto://host?p=0&p=1&p=2').ok());
    });
    it('matches multiple query string parameters with a splat', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host?ps={multi...}');
      const m0 = pattern.matches('proto://host');
      spec_helpers.assert.isTrue(m0.ok());
      spec_helpers.assert.deepEqual(m0.getParams(), {
        multi: []
      });
      const m1 = pattern.matches('proto://host?ps=0');
      spec_helpers.assert.isTrue(m1.ok());
      spec_helpers.assert.deepEqual(m1.getParams(), {
        multi: ['0']
      });
      const m2 = pattern.matches('proto://host?ps=0&ps=1&ps=2');
      spec_helpers.assert.isTrue(m2.ok());
      spec_helpers.assert.deepEqual(m2.getParams(), {
        multi: ['0', '1', '2']
      });
    });
    it('captures a hash', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host/root#{hash}');
      const m = pattern.matches('proto://host/root#value');
      spec_helpers.assert.isTrue(m.ok());
      spec_helpers.assert.deepEqual(m.getParams(), {
        hash: 'value'
      });
    });
    it('URI-decodes matched parameters', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host/root/{child}?q={search}');
      const m = pattern.matches('proto://host/root/hooray%3E%20for%3C%20encodings?q=%3F%26%3F!');
      spec_helpers.assert.isTrue(m.ok());
      spec_helpers.assert.deepEqual(m.getParams(), {
        child: 'hooray> for< encodings',
        search: '?&?!'
      });
    });
    it('ignores the value of an empty capture', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host/root/{}?q={}#{}');
      const m = pattern.matches('proto://host/root/anything?q=at#all');
      spec_helpers.assert.isTrue(m.ok());
      spec_helpers.assert.deepEqual(m.getParams(), {});
    });
  });
  it('prints itself as a string for debugging', () => {
    spec_helpers.assert.strictEqual(new lib_atom_uriPattern.default('proto://host/exact').toString(), '<URIPattern proto://host/exact>');
    spec_helpers.assert.strictEqual(new lib_atom_uriPattern.default('proto://host/{param}?q={value}').toString(), '<URIPattern proto://host/{param}?q={value}>');
  });
  describe('match objects', () => {
    it('prints itself as a string for debugging', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host/exact');
      const m = pattern.matches('proto://host/exact');
      spec_helpers.assert.strictEqual(m.toString(), '<URIMatch ok>');
    });
    it('prints captured values', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host/{capture0}/{capture1}');
      const m = pattern.matches('proto://host/first/and%20escaped');
      spec_helpers.assert.strictEqual(m.toString(), '<URIMatch ok capture0="first" capture1="and escaped">');
    });
    it('remembers the matched URI', () => {
      const pattern = new lib_atom_uriPattern.default('proto://host/{capture0}/{capture1}');
      const m = pattern.matches('proto://host/first/and%20escaped');
      spec_helpers.assert.strictEqual(m.getURI(), 'proto://host/first/and%20escaped');
    });
    it('behaves like a nonURIMatch', () => {
      const pattern = new lib_atom_uriPattern.default('proto://yes');
      const m = pattern.matches('proto://no');
      spec_helpers.assert.isFalse(m.ok());
      spec_helpers.assert.isUndefined(m.getURI());
      spec_helpers.assert.deepEqual(m.getParams(), {});
      spec_helpers.assert.strictEqual(m.toString(), '<nonURIMatch>');
    });
  });
});
