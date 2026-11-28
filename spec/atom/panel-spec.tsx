import { Emitter } from 'atom';

import Panel from '../../lib/atom/panel';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: the panel's workspace is Pulsar's, so its `addLeftPanel` is
// faked on `atom.workspace`; the panel is read from what that returned.

describe('Panel', () => {
  let emitter: Emitter;
  let fakePanel: { destroy: jasmine.Spy; onDidDestroy(cb: () => void): unknown; show: jasmine.Spy; hide: jasmine.Spy };
  let addLeftPanel: jasmine.Spy;

  beforeEach(() => {
    emitter = new Emitter();
    fakePanel = {
      destroy: jasmine.createSpy('destroy').andCallFake(() => emitter.emit('destroy')),
      onDidDestroy: (cb) => emitter.on('destroy', cb),
      show: jasmine.createSpy('show'),
      hide: jasmine.createSpy('hide')
    };
    addLeftPanel = spyOn(atom.workspace, 'addLeftPanel').andReturn(fakePanel as never);
  });

  afterEach(() => emitter.dispose());

  it('renders its children into a Pulsar panel', () => {
    let { unmount } = renderWithPulsar(() => (
      <Panel location="left" options={{ some: 'option' } as never}>
        <div class="panel-content">hello</div>
      </Panel>
    ));
    assert.strictEqual(addLeftPanel.callCount, 1);
    let options = addLeftPanel.mostRecentCall.args[0];
    assert.strictEqual(options.some, 'option');
    assert.strictEqual((options.item as HTMLElement).querySelector('.panel-content')!.textContent, 'hello');

    unmount();
    assert.strictEqual(fakePanel.destroy.callCount, 1);
  });

  it('calls props.onDidClosePanel when the panel is destroyed unexpectedly', () => {
    let onDidClosePanel = jasmine.createSpy('onDidClosePanel');
    renderWithPulsar(() => (
      <Panel location="left" onDidClosePanel={onDidClosePanel}>
        <div>hello</div>
      </Panel>
    ));
    fakePanel.destroy();
    assert.strictEqual(onDidClosePanel.callCount, 1);
  });
});
