import { CommandRegistry, TextBuffer } from 'atom';
import cx from 'classnames';

import TabGroup from '../tab-group';

import { TabbableInput, TabbableSummary, TabbableTextEditor } from './tabbable';

interface RemoteConfigurationViewProps {
  tabGroup: TabGroup;
  currentProtocol: 'https' | 'ssh';
  sourceRemoteBuffer: TextBuffer;
  didChangeProtocol(newValue: string): unknown;

  // Atom environment
  commands: CommandRegistry;
}

export default function RemoteConfigurationView(
  props: RemoteConfigurationViewProps
) {
  const httpsClassNames = () =>
    cx(
      'github-RemoteConfiguration-protocolOption',
      'github-RemoteConfiguration-protocolOption--https',
      'input-label'
    );

  const sshClassNames = () =>
    cx(
      'github-RemoteConfiguration-protocolOption',
      'github-RemoteConfiguration-protocolOption--ssh',
      'input-label'
    );

  const handleProtocolChange = (event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    props.didChangeProtocol(event.target.value);
  };

  return (
    <details class="github-RemoteConfiguration-details block">
      <TabbableSummary tabGroup={props.tabGroup} commands={props.commands}>
        Advanced
      </TabbableSummary>
      <main>
        <div class="github-RemoteConfiguration-protocol block">
          <span class="github-RemoteConfiguration-protocolHeading">
            Protocol:
          </span>
          <label class={httpsClassNames()}>
            <TabbableInput
              tabGroup={props.tabGroup}
              commands={props.commands}
              class="input-radio"
              type="radio"
              name="protocol"
              value="https"
              checked={props.currentProtocol === 'https'}
              onChange={handleProtocolChange}
            />
            HTTPS
          </label>
          <label class={sshClassNames()}>
            <TabbableInput
              tabGroup={props.tabGroup}
              commands={props.commands}
              class="input-radio"
              type="radio"
              name="protocol"
              value="https"
              checked={props.currentProtocol === 'ssh'}
              onChange={handleProtocolChange}
            />
            SSH
          </label>
        </div>
        <div class="github-RemoteConfiguration-sourceRemote block">
          <label class="input-label">
            Source remote name:
            <TabbableTextEditor
              class="github-RemoteConfiguration-sourceRemoteName"
              tabGroup={props.tabGroup}
              commands={props.commands}
              mini={true}
              autoWidth={false}
              buffer={props.sourceRemoteBuffer}
            />
          </label>
        </div>
      </main>
    </details>
  );
}
