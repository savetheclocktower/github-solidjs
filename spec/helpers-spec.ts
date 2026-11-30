import { renderMarkdown, sanitizeHTML } from '../lib/helpers';

import { assert } from './helpers';

// Inserts sanitized HTML the way the views do, and returns its container.
function insert(html: string) {
  let container = document.createElement('div');
  container.replaceChildren(sanitizeHTML(html));
  return container;
}

// Whether a container holds anything that could run script.
function hasScriptVector(container: Element) {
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
    for (let html of [
      '<img src=x onerror="window.pwned = true">',
      '<a href="javascript:alert(1)">a</a>',
      '<script>window.pwned = true</script>',
      '<iframe src="https://example.com"></iframe>'
    ]) {
      let raw = document.createElement('div');
      raw.innerHTML = html;
      assert.isTrue(hasScriptVector(raw), `detector missed: ${html}`);
    }
  });

  it('returns a DocumentFragment', () => {
    assert.isTrue(sanitizeHTML('<b>hi</b>') instanceof DocumentFragment);
  });

  it('removes script elements', () => {
    let container = insert('<p>before</p><script>window.pwned = true</script><p>after</p>');
    assert.isNull(container.querySelector('script'));
    assert.strictEqual(container.textContent, 'beforeafter');
  });

  it('removes event-handler attributes', () => {
    let container = insert('<img src="x" onerror="window.pwned = true"><a href="#" onclick="x()">a</a>');
    assert.isFalse(hasScriptVector(container));
  });

  it('removes javascript: URLs', () => {
    let container = insert('<a href="javascript:alert(1)">a</a><a href="  JaVaScRiPt:alert(1)">b</a>');
    assert.isFalse(hasScriptVector(container));
  });

  it('removes iframes, objects, and embeds', () => {
    let container = insert('<iframe src="https://example.com"></iframe><object data="x"></object><embed src="x">');
    assert.isFalse(hasScriptVector(container));
  });

  // CVE-2024-47875: nesting-based mutation XSS, which fooled DOMPurify < 2.5.0
  // (and 3.x < 3.1.3) into leaving an `onerror` handler behind.
  it('neutralizes the deep-nesting mutation XSS payload', () => {
    let payload =
      '<div>'.repeat(512) +
      '<form><math><mtext><table><mglyph><style><img src=x onerror="window.pwned = true">' +
      '</div>'.repeat(512);
    let container = insert(payload);
    assert.isFalse(hasScriptVector(container));

    // Even if someone later serializes and reparses the result (which the
    // views don't do), no handler may appear.
    let reparsed = document.createElement('div');
    reparsed.innerHTML = container.innerHTML;
    assert.isFalse(hasScriptVector(reparsed));
  });

  it('neutralizes namespace-confusion payloads', () => {
    let payloads = [
      '<math><mtext><table><mglyph><style><!--</style><img title="--&gt;&lt;img src=1 onerror=alert(1)&gt;">',
      '<svg></p><style><a id="</style><img src=1 onerror=alert(1)>">',
      '<form><math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>'
    ];
    for (let payload of payloads) {
      let container = insert(payload);
      let reparsed = document.createElement('div');
      reparsed.innerHTML = container.innerHTML;
      assert.isFalse(hasScriptVector(container), `payload left a vector: ${payload}`);
      assert.isFalse(hasScriptVector(reparsed), `payload left a vector after reparsing: ${payload}`);
    }
  });

  it('keeps the markup the views rely on', () => {
    let container = insert(
      '<p>Hi <a class="user-mention" href="https://github.com/octocat" data-url="https://github.com/octocat">@octocat</a>, ' +
        'see <a class="issue-link" href="https://github.com/o/r/issues/1" data-url="https://github.com/o/r/issues/1">#1</a>.</p>' +
        '<pre><code>let x = 1;</code></pre>'
    );
    let mention = container.querySelector('.user-mention');
    assert.isTrue(mention instanceof HTMLAnchorElement);
    assert.strictEqual(mention!.getAttribute('href'), 'https://github.com/octocat');
    assert.strictEqual((mention as HTMLElement).dataset.url, 'https://github.com/octocat');
    assert.strictEqual(container.querySelector('.issue-link')!.getAttribute('data-url'), 'https://github.com/o/r/issues/1');
    assert.strictEqual(container.querySelector('pre code')!.textContent, 'let x = 1;');
  });
});

describe('renderMarkdown', () => {
  it('renders Markdown to HTML', () => {
    let html = renderMarkdown('**bold** and `code`\n\n- one\n- two');
    assert.include(html, '<strong>bold</strong>');
    assert.include(html, '<code>code</code>');
    assert.include(html, '<li>one</li>');
  });

  it('produces HTML that sanitizeHTML makes safe, even with raw HTML in the Markdown', () => {
    let container = insert(
      renderMarkdown('# Title\n\n<img src=x onerror="window.pwned = true">\n\n[link](javascript:alert(1)) **ok**')
    );
    assert.isFalse(hasScriptVector(container));
    assert.strictEqual(container.querySelector('h1')!.textContent, 'Title');
    assert.strictEqual(container.querySelector('strong')!.textContent, 'ok');
  });
});
