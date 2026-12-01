import { TextBuffer, TextEditor } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';

import TabGroup from '../../lib/tab-group';
import RemoteConfigurationView from '../../lib/views/remote-configuration-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Added: the radios follow `currentProtocol`, and every control joins the tab
// group.

describe('RemoteConfigurationView', () => {
  function build({
    currentProtocol = 'https' as 'https' | 'ssh',
    sourceRemoteBuffer = new TextBuffer(),
    didChangeProtocol = (() => {}) as (value: string) => unknown,
    tabGroup = new TabGroup()
  } = {}) {
    let [protocol, setProtocol] = createSignal(currentProtocol);
    let result = renderWithPulsar(() => (
      <RemoteConfigurationView
        currentProtocol={protocol()}
        didChangeProtocol={didChangeProtocol}
        sourceRemoteBuffer={sourceRemoteBuffer}
        tabGroup={tabGroup}
      />
    ));
    let radio = (name: string) =>
      result.container.querySelector<HTMLInputElement>(
        `.github-RemoteConfiguration-protocolOption--${name} .input-radio`
      )!;
    let editor = () =>
      (
        result.container.querySelector('.github-RemoteConfiguration-sourceRemoteName') as unknown as {
          getModel(): TextEditor;
        }
      ).getModel();
    return { ...result, radio, editor, setProtocol, tabGroup };
  }

  it('passes models to the appropriate controls', () => {
    let sourceRemoteBuffer = new TextBuffer();
    let { radio, editor } = build({ currentProtocol: 'ssh', sourceRemoteBuffer });
    assert.strictEqual(editor().getBuffer(), sourceRemoteBuffer);
    assert.isFalse(radio('https').checked);
    assert.isTrue(radio('ssh').checked);
  });

  it('updates the radios when currentProtocol changes', () => {
    let { radio, setProtocol } = build({ currentProtocol: 'https' });
    setProtocol('ssh');
    assert.isFalse(radio('https').checked);
    assert.isTrue(radio('ssh').checked);
  });

  it('calls a callback when the protocol is changed', () => {
    let didChangeProtocol = jasmine.createSpy('didChangeProtocol');
    let { radio } = build({ didChangeProtocol });
    fireEvent.click(radio('ssh'));
    assert.deepEqual(didChangeProtocol.mostRecentCall.args, ['ssh']);
  });

  it('adds each control to the tab group', () => {
    let { container, radio, tabGroup } = build();
    let summary = container.querySelector<HTMLElement>('summary')!;
    let editorElement = container.querySelector<HTMLElement>('.github-RemoteConfiguration-sourceRemoteName')!;
    for (let el of [summary, radio('https'), radio('ssh'), editorElement]) {
      assert.isTrue(tabGroup.hasElement(el), `${el.className || el.tagName} is in the tab group`);
    }
  });
});
