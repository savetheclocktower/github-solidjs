import { Disposable } from 'atom';
import { createSignal } from 'solid-js';

import Keystroke from '../../lib/atom/keystroke';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: the target is an element prop instead of a RefHolder.

describe('Keystroke', () => {
  let root: HTMLElement;
  let child: HTMLElement;
  let subs: Disposable[];

  beforeEach(() => {
    root = document.createElement('div');
    root.className = 'github-KeystrokeTest';
    child = document.createElement('div');
    child.className = 'github-KeystrokeTest-child';
    root.appendChild(child);
    subs = [
      atom.commands.add(root, 'keystroke-test:root', () => {}),
      atom.commands.add(child, 'keystroke-test:child', () => {}),
      atom.keymaps.add('keystroke-spec', {
        '.github-KeystrokeTest': { 'ctrl-x': 'keystroke-test:root' },
        '.github-KeystrokeTest-child': { 'alt-x': 'keystroke-test:root', 'ctrl-y': 'keystroke-test:child' }
      })
    ];
  });

  afterEach(() => subs.forEach((s) => s.dispose()));

  let isMac = process.platform === 'darwin';
  let keystroke = (container: HTMLElement) => container.querySelector('span.keystroke');

  it('renders nothing for an unmapped command', () => {
    let { container } = renderWithPulsar(() => <Keystroke command="keystroke-test:unmapped" />);
    assert.isNull(keystroke(container));
  });

  it('renders nothing for a command that does not apply to the current target', () => {
    let { container } = renderWithPulsar(() => <Keystroke command="keystroke-test:child" target={root} />);
    assert.isNull(keystroke(container));
  });

  it('renders a registered keystroke', () => {
    let { container } = renderWithPulsar(() => <Keystroke command="keystroke-test:root" target={root} />);
    assert.strictEqual(keystroke(container)!.textContent, isMac ? '⌃X' : 'Ctrl+X');
  });

  it('uses the target to disambiguate keystroke bindings', () => {
    let [target, setTarget] = createSignal(root);
    let { container } = renderWithPulsar(() => <Keystroke command="keystroke-test:root" target={target()} />);
    assert.strictEqual(keystroke(container)!.textContent, isMac ? '⌃X' : 'Ctrl+X');
    setTarget(child);
    assert.strictEqual(keystroke(container)!.textContent, isMac ? '⌥X' : 'Alt+X');
  });

  it('re-renders if the command prop changes', () => {
    let [command, setCommand] = createSignal('keystroke-test:root');
    let { container } = renderWithPulsar(() => <Keystroke command={command()} target={child} />);
    assert.strictEqual(keystroke(container)!.textContent, isMac ? '⌥X' : 'Alt+X');
    setCommand('keystroke-test:child');
    assert.strictEqual(keystroke(container)!.textContent, isMac ? '⌃Y' : 'Ctrl+Y');
  });
});
