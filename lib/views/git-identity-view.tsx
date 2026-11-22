import { TextBuffer } from 'atom';

import AtomTextEditor from '../atom/atom-text-editor';

interface GitIdentityViewProps {
  // Model
  usernameBuffer: TextBuffer;
  emailBuffer: TextBuffer;
  canWriteLocal: boolean;

  // Action methods
  setLocal(): void;
  setGlobal(): void;
  close(): void;
}

export default function GitIdentityView(props: GitIdentityViewProps) {
  return (
    <div class="github-GitIdentity">
      <h1 class="github-GitIdentity-title">Git Identity</h1>
      <p class="github-GitIdentity-explanation">
        Please set the username and email address that you wish to use to author
        git commits. This will write to the
        <code>user.name</code> and <code>user.email</code> values in your git
        configuration at the chosen scope.
      </p>
      <div class="github-GitIdentity-text">
        <AtomTextEditor
          mini
          placeholderText="name"
          buffer={props.usernameBuffer}
        />
        <AtomTextEditor
          mini
          placeholderText="email address"
          buffer={props.emailBuffer}
        />
      </div>
      <div class="github-GitIdentity-buttons">
        <button class="btn" onClick={props.close}>
          Cancel
        </button>
        <button
          class="btn btn-primary"
          title="Configure git for this repository"
          onClick={props.setLocal}
          disabled={!props.canWriteLocal}
        >
          Use for this repository
        </button>
        <button
          class="btn btn-primary"
          title="Configure git globally for your operating system user account"
          onClick={props.setGlobal}
        >
          Use for all repositories
        </button>
      </div>
    </div>
  );
}
