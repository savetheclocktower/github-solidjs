'use strict';

var lib_helpers = require('../helpers.js');
var spec_helpers = require('./helpers.js');
require('atom');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/package-config.js');
require('../package-json.js');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
require('../event-kit.js');
require('../lib/models/author.js');
require('../lib/solid-setup.js');
require('../web.js');
require('../solid.js');
require('@electron/remote');
require('../dedent.js');
require('electron');
require('../lib/get-repo-pipeline-manager.js');
require('../lib/action-pipeline.js');
require('../composite-git-strategy.js');
require('../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../lib/git-prompt-server.js');
require('net');
require('../lib/git-temp-dir.js');
require('../lib/git-worker.js');
require('../lib/models/command-config.js');
require('crypto');
require('../lib/models/patch/file.js');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../console.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/endpoint.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/views/git-timings-view.js');
require('../lib/atom/octicon.js');
require('../index2.js');
require('../lib/models/file-system-change-observer.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository.js');
require('../index4.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../discard-history.js');
require('../lib/models/discard-history-stores.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/repository-states/too-large.js');
require('../lib/models/repository-states/untrusted-config.js');
require('../lib/models/repository-states/untrusted.js');
require('../lib/models/repository-states/untrusted-owner.js');
require('./utils.js');

// Inserts sanitized HTML the way the views do, and returns its container.
function insert(html) {
  let container = document.createElement('div');
  container.replaceChildren(lib_helpers.sanitizeHTML(html));
  return container;
}
// Whether a container holds anything that could run script.
function hasScriptVector(container) {
  if (container.querySelector('script, iframe, object, embed')) return true;
  for (let el of Array.from(container.querySelectorAll('*'))) {
    for (let attr of Array.from(el.attributes)) {
      if (/^on/i.test(attr.name)) return true;
      if (/^\s*(javascript|vbscript|data):/i.test(attr.value) && /^(href|src|xlink:href|action|formaction)$/i.test(attr.name)) {
        return true;
      }
    }
  }
  return false;
}
describe('sanitizeHTML', () => {
  // A control: the detector must flag these when they are NOT sanitized, or
  // the tests below prove nothing.
  it('has a detector that flags unsanitized script vectors', () => {
    for (let html of ['<img src=x onerror="window.pwned = true">', '<a href="javascript:alert(1)">a</a>', '<script>window.pwned = true</script>', '<iframe src="https://example.com"></iframe>']) {
      let raw = document.createElement('div');
      raw.innerHTML = html;
      spec_helpers.assert.isTrue(hasScriptVector(raw), `detector missed: ${html}`);
    }
  });
  it('returns a DocumentFragment', () => {
    spec_helpers.assert.isTrue(lib_helpers.sanitizeHTML('<b>hi</b>') instanceof DocumentFragment);
  });
  it('removes script elements', () => {
    let container = insert('<p>before</p><script>window.pwned = true</script><p>after</p>');
    spec_helpers.assert.isNull(container.querySelector('script'));
    spec_helpers.assert.strictEqual(container.textContent, 'beforeafter');
  });
  it('removes event-handler attributes', () => {
    let container = insert('<img src="x" onerror="window.pwned = true"><a href="#" onclick="x()">a</a>');
    spec_helpers.assert.isFalse(hasScriptVector(container));
  });
  it('removes javascript: URLs', () => {
    let container = insert('<a href="javascript:alert(1)">a</a><a href="  JaVaScRiPt:alert(1)">b</a>');
    spec_helpers.assert.isFalse(hasScriptVector(container));
  });
  it('removes iframes, objects, and embeds', () => {
    let container = insert('<iframe src="https://example.com"></iframe><object data="x"></object><embed src="x">');
    spec_helpers.assert.isFalse(hasScriptVector(container));
  });
  // CVE-2024-47875: nesting-based mutation XSS, which fooled DOMPurify < 2.5.0
  // (and 3.x < 3.1.3) into leaving an `onerror` handler behind.
  it('neutralizes the deep-nesting mutation XSS payload', () => {
    let payload = '<div>'.repeat(512) + '<form><math><mtext><table><mglyph><style><img src=x onerror="window.pwned = true">' + '</div>'.repeat(512);
    let container = insert(payload);
    spec_helpers.assert.isFalse(hasScriptVector(container));
    // Even if someone later serializes and reparses the result (which the
    // views don't do), no handler may appear.
    let reparsed = document.createElement('div');
    reparsed.innerHTML = container.innerHTML;
    spec_helpers.assert.isFalse(hasScriptVector(reparsed));
  });
  it('neutralizes namespace-confusion payloads', () => {
    let payloads = ['<math><mtext><table><mglyph><style><!--</style><img title="--&gt;&lt;img src=1 onerror=alert(1)&gt;">', '<svg></p><style><a id="</style><img src=1 onerror=alert(1)>">', '<form><math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>'];
    for (let payload of payloads) {
      let container = insert(payload);
      let reparsed = document.createElement('div');
      reparsed.innerHTML = container.innerHTML;
      spec_helpers.assert.isFalse(hasScriptVector(container), `payload left a vector: ${payload}`);
      spec_helpers.assert.isFalse(hasScriptVector(reparsed), `payload left a vector after reparsing: ${payload}`);
    }
  });
  it('keeps the markup the views rely on', () => {
    let container = insert('<p>Hi <a class="user-mention" href="https://github.com/octocat" data-url="https://github.com/octocat">@octocat</a>, ' + 'see <a class="issue-link" href="https://github.com/o/r/issues/1" data-url="https://github.com/o/r/issues/1">#1</a>.</p>' + '<pre><code>let x = 1;</code></pre>');
    let mention = container.querySelector('.user-mention');
    spec_helpers.assert.isTrue(mention instanceof HTMLAnchorElement);
    spec_helpers.assert.strictEqual(mention.getAttribute('href'), 'https://github.com/octocat');
    spec_helpers.assert.strictEqual(mention.dataset.url, 'https://github.com/octocat');
    spec_helpers.assert.strictEqual(container.querySelector('.issue-link').getAttribute('data-url'), 'https://github.com/o/r/issues/1');
    spec_helpers.assert.strictEqual(container.querySelector('pre code').textContent, 'let x = 1;');
  });
});
describe('renderMarkdown', () => {
  it('renders Markdown to HTML', () => {
    let html = lib_helpers.renderMarkdown('**bold** and `code`\n\n- one\n- two');
    spec_helpers.assert.include(html, '<strong>bold</strong>');
    spec_helpers.assert.include(html, '<code>code</code>');
    spec_helpers.assert.include(html, '<li>one</li>');
  });
  it('produces HTML that sanitizeHTML makes safe, even with raw HTML in the Markdown', () => {
    let container = insert(lib_helpers.renderMarkdown('# Title\n\n<img src=x onerror="window.pwned = true">\n\n[link](javascript:alert(1)) **ok**'));
    spec_helpers.assert.isFalse(hasScriptVector(container));
    spec_helpers.assert.strictEqual(container.querySelector('h1').textContent, 'Title');
    spec_helpers.assert.strictEqual(container.querySelector('strong').textContent, 'ok');
  });
});
