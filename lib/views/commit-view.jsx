import { createMemo, createSignal, Match, onMount, Show, Switch } from 'solid-js';
import classnames from 'classnames';
import { CompositeDisposable } from 'atom';

import Commands, { Command } from '../atom/commands';
import TextEditor from '../atom/atom-text-editor';
import Tooltip from '../atom/tooltip';
import { Select } from "@thisbeyond/solid-select";

import CoAuthorForm from './co-author-form';
import RecentCommitsView from './recent-commits-view';
import StagingView from './staging-view';

import { LINE_ENDING_REGEX } from '../helpers';

const TOOLTIP_DELAY = 200;
let FakeKeyDownEvent = null;

// MODELS?
import Author from '../models/author';
import ObserveModel from './observe-model';

// workspace: Workspace
// config: Config
// tooltips: object
// commands: object

// lastCommit: object
// currentBranch: object
// isMerging: boolean
// mergeConflictsExist: boolean
// stagedChangesExist: boolean
// isCommitting: boolean
// commitPreviewActive: boolean
// deactivateComitBox: boolean
// maximumCharacterLimit: number
// messageBuffer: object
// userStore: UserStorePropType
// selectedCoAuthors?: AuthorPropType[]
// updateSelectedCoAuthors?: function
// commit: function
// abortMerge: function
// prepareToCommit: function
// toggleExpandedCommitMessageEditor: function
// toggleCommitPreview: function
// activateCommitPreview: function

function CoAuthorListItemField(props) {
  return (
    <Show when={props.value && props.value.length > 0}>
      <span class={`github-CommitView-coAuthorEditor-${props.fieldName}`}>
        {props.value}
      </span>
    </Show>
  );
}

function CoAuthorValue(props) {
  let fullName = props.author.getFullName();
  return (
    <Switch fallback={<span>{props.author.getEmail()}</span>}>
      <Match when={fullName && fullName.length > 0}>
        <span>{fullName}</span>
      </Match>
      <Match when={props.author.hasLogin()}>
        <span>{props.author.getLogin()}</span>
      </Match>
    </Switch>
  );
}

function CoAuthorToggleIcon(props) {
  const svgPath = 'M9.875 2.125H12v1.75H9.875V6h-1.75V3.875H6v-1.75h2.125V0h1.75v2.125zM6 6.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5V6c0-1.316 2-2 2-2s.114-.204 0-.5c-.42-.31-.472-.795-.5-2C1.587.293 2.434 0 3 0s1.413.293 1.5 1.5c-.028 1.205-.08 1.69-.5 2-.114.295 0 .5 0 .5s2 .684 2 2v.5z';
  const classNames = classnames(
    'github-CommitView-coAuthorToggleIcon',
    { focused: props.focused }
  );
  return (
    <svg class={classNames} viewBox="0 0 12 7" xmlns="http://www.w3.org/2000/svg">
      <title>Add or remove co-authors</title>
      <path d={svgPath} />
    </svg>
  );
}

function HardWrapIcon(props) {
  const svgPaths = {
    hardWrapEnabled: {
      path1: 'M7.058 10.2h-.975v2.4L2 9l4.083-3.6v2.4h.97l1.202 1.203L7.058 10.2zm2.525-4.865V4.2h2.334v1.14l-1.164 1.165-1.17-1.17z',
      path2: 'M7.842 6.94l2.063 2.063-2.122 2.12.908.91 2.123-2.123 1.98 1.98.85-.848L11.58 8.98l2.12-2.123-.824-.825-2.122 2.12-2.062-2.06z',
    },
    hardWrapDisabled: {
      path1: 'M11.917 8.4c0 .99-.788 1.8-1.75 1.8H6.083v2.4L2 9l4.083-3.6v2.4h3.5V4.2h2.334v4.2z',
    },
  };

  let classNames = classnames('icon', {
    hardwrap: props.hardWrap,
    'icon-hardwrap-enabled': props.hardWrap,
    'no-hardwrap': !props.hardWrap,
    'icon-hardwrap-disabled': !props.hardWrap,
    hidden: props.notApplicable || !props.hardWrap
  })

  return (
    <Show when={!props.notApplicable}>
      <div class={classNames}>
        <Show when={props.hardWrap}>
          <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
            <path d={svgPaths.hardWrapDisabled.path1} fill-rule="evenodd" />
          </svg>
        </Show>
        <Show when={!props.hardWrap}>
          <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
            <g fill-rule="evenodd">
              <path d={svgPaths.hardWrapEnabled.path1} />
              <path fill-rule="nonzero" d={svgPaths.hardWrapEnabled.path2} />
            </g>
          </svg>
        </Show>
      </div>
    </Show>
  )
}

export default function CommitView(props) {
  const [key, setKey] = createSignal(0);
  const [showWorking, setShowWorking] = createSignal(false);
  const [showCoAuthorInput, setShowCoAuthorInput] = createSignal(false);
  const [showCoAuthorForm, setShowCoAuthorForm] = createSignal(false);
  const [coAuthorInput, setCoAuthorInput] = createSignal('');

  const [autoWrap, setAutoWrap] = createSignal(false);
  const [messageBuffer, setMessageBuffer] = createSignal(null);
  const [commitMessageText, setCommitMessageText] = createSignal('');

  const [charactersOnFirstRow, setCharactersOnFirstRow] = createSignal(0);
  const [isCursorOnFirstRow, setIsCursorOnFirstRow] = createSignal(true);

  const subscriptions = new CompositeDisposable();

  console.log('CommitView PROPS:', props.lastCommit, props);

  const forceUpdate = () => setKey(prev => prev + 1);

  const didMoveCursor = () => forceUpdate();

  let timeoutHandle = null;

  const scheduleShowWorking = (props) => {
    if (props.isCommitting) {
      if (!showWorking() && timeoutHandle === null) {
        timeoutHandle = setTimeout(() => {
          timeoutHandle = null;
          setShowWorking(true);
        }, 1000);
      }
    } else {
      clearTimeout(timeoutHandle);
      timeoutHandle = null;
      setShowWorking(false);
    }
  };

  onMount(() => {
    scheduleShowWorking(props);

    setAutoWrap(props.config.get('github.automaticCommitMessageWrapping'));
    subscriptions.add(
      props.config.onDidChange(
        'github.automaticCommitMessageWrapping',
        (newValue) => setAutoWrap(newValue)
      ),
      // TODO: ???
      props.messageBuffer.onDidChange(
        (newBuffer) => setMessageBuffer(newBuffer)
      )
    );
    if (textEditorRef) {
      console.error('AHA! textEditorRef', textEditorRef, 'textEditorElementRef', textEditorElementRef, performance.now());
      subscriptions.add(
        textEditorRef.onDidChange(() => {
          setCharactersOnFirstRow(textEditorRef.lineTextForBufferRow(0).length);
        }),
        textEditorRef.onDidChangeCursorPosition(({ newBufferPosition }) => {
          setIsCursorOnFirstRow(newBufferPosition.row === 0);
        })
      );
    } else {
      console.error('NO TEXT EDITOR REF! BOO!', textEditorRef, textEditorElementRef, performance.now());
    }
  });

  const remainingCharacters = createMemo(() => {
    return props.maximumCharacterLimit - charactersOnFirstRow();
  })

  const remainingCharactersLabel = createMemo(() => {
    if (!isCursorOnFirstRow()) return '∞';
    return String(remainingCharacters());
  });

  const remainingCharactersClassName = createMemo(() => {
    if (remainingCharactersLabel() === '∞') return '';
    if (remainingCharacters() < 0) return 'is-error';
    if (remainingCharacters() < props.maximumCharacterLimit / 4) {
      return 'is-warning';
    }
    return '';
  })

  // TODO
  // const scheduleShowWorking = () => {
  //   if (props.isCommitting) {
  //     if (!showWorking())
  //   }
  // }

  const isValidMessage = () => props.messageBuffer.getText()
    .replace(/^#.*$/gm, '').trim().length !== 0;
  const isSingleLineMessage = () => props.messageBuffer.getText()
    .split(LINE_ENDING_REGEX).length === 1;

  const commitIsEnabledIfAmending = createMemo(() => {
    return !props.isCommitting &&
      !props.mergeConflictsExist &&
      props.lastCommit?.isPresent() &&
      (props.deactivateCommitBox || true);
  });

  const commitIsEnabledIfNotAmending = createMemo(() => {
    return !props.isCommitting &&
      props.stagedChangesExist &&
      !props.mergeConflictsExist &&
      props.lastCommit?.isPresent() &&
      (props.deactivateCommitBox || isValidMessage);
  });

  // const commitIsEnabled = (amend) => {
  //   return !props.isCommitting &&
  //     (amend || props.stagedChangesExist) &&
  //     !props.mergeConflictsExist &&
  //     props.lastCommit.isPresent() &&
  //     (props.deactivateCommitBox || (amend || isValidMessage()));
  // };

  const commitButtonText = createMemo(() => {
    if (showWorking()) {
      return 'Working...';
    } else if (props.currentBranch.isDetached()) {
      return 'Create detached commit';
    } else if (props.currentBranch.isPresent()) {
      return `Commit to ${props.currentBranch.getName()}`;
    } else {
      return 'Commit';
    }
  });

  const toggleExpandedCommitMessageEditor = () => {
    return props.toggleExpandedCommitMessageEditor(
      props.messageBuffer.getText()
    );
  };

  const abortMerge = () => props.abortMerge();

  const matchAuthors = (authors, filterText, selectedAuthors) => {
    let matchedAuthors = authors.filter(
      (author, index) => {
        let isAlreadySelected = selectedAuthors && selectedAuthors.find(selected => selected.matches(author));
        let matchesFilter = [
          author.getLogin(),
          author.getFullName(),
          author.getEmail()
        ].some(field => field && field.toLowerCase().includes(filterText.toLowerCase()));
        return !isAlreadySelected && matchesFilter;
      }
    );
    matchedAuthors.push(Author.createNew('Add new author', filterText));
    return matchedAuthors;
  };

  const handleSelectedCoAuthorsChanged = (selectedCoAuthors, ...rest) => {
    console.log('handleSelectedCoAuthorsChanged', selectedCoAuthors, ...rest);
    let newAuthor = selectedCoAuthors.find(author => author.isNew());

    if (newAuthor) {
      setCoAuthorInput(newAuthor.getFullName());
      setShowCoAuthorForm(true);
    } else {
      props.updateSelectedCoAuthors(selectedCoAuthors);
    }
  };

  const submitNewCoAuthor = (newAuthor) => {
    props.updateSelectedCoAuthors(
      props.selectedCoAuthors,
      newAuthor
    );
    setShowCoAuthorForm(false);
  };

  const cancelNewCoAuthor = () => setShowCoAuthorForm(false);

  let refCommitPreviewButton;
  let refExpandButton;
  let refCommitButton;
  let refHardWrapButton;
  let refAbortMergeButton;
  let refCoAuthorToggle;
  let refCoAuthorSelect;
  let refCoAuthorForm;
  let refEditorComponent;
  let refEditorModel;
  let refEditor;


  const excludeCoAuthor = () => {
    const author = refCoAuthorSelect?.getFocusedOption() ?? null;
    if (!author || author.isNew()) {
      return;
    }

    let excluded = this.props.config.get('github.excludedUsers');
    if (excluded !== '') {
      excluded += ', ';
    }
    excluded += author.getEmail();
    this.props.config.set('github.excludedUsers', excluded);
  };

  const hasFocus = () => {
    return rootRef.contains(document.activeElement);
  };

  const proxyKeyCode = (keyCode) => {
    return (event) => {
      if (!refCoAuthorSelect) return;
      if (!FakeKeyDownEvent) {
        FakeKeyDownEvent = class extends CustomEvent {
          constructor(kCode) {
            super('keydown');
            this.keyCode = kCode;
          }
        };
      }

      const fakeEvent = new FakeKeyDownEvent(keyCode);
      // TODO
      // refCoAuthorSelect.handleKeyDown(fakeEvent);
      if (fakeEvent.defaultPrevented) {
        event.abortKeyBinding();
      }
    };
  };

  // TODO
  // const getFocus = (element) => {
  //
  // };

  let rootRef;
  let commitPreviewButtonRef;
  let coAuthorToggleButtonRef;
  let hardWrapToggleButtonRef;
  let expandToggleButtonRef;
  let abortMergeButtonRef;
  let commitButtonRef;
  /** @type {import('atom').TextEditor} */
  let textEditorRef;
  let textEditorElementRef;

  const commitViewEditorClassNames = classnames('github-CommitView-editor', {
    'is-expanded': props.deactivateCosmmitBox
  });
  const coAuthorToggleButtonClassNames = classnames('github-CommitView-coAuthorToggle', {
    focused: showCoAuthorInput()
  });
  const remainingCharactersClassNames = classnames('github-CommitView-remaining-characters', remainingCharactersClassName);

  const showAbortMergeButton = props.isMerging;

  const toggleHardWrap = () => {
    const currentSetting = props.config.get('github.automaticCommitMessageWrapping');
    props.config.set('github.automaticCommitMessageWrapping', !currentSetting);
  };

  const commitIsEnabled = (amend) => {
    return !props.isCommitting &&
      (amend || props.stagedChangesExist) &&
      !props.mergeConflictsExist &&
      props.lastCommit.isPresent() &&
      (props.deactivateCommitBox || (amend || isValidMessage()));
  };

  const commit = async (_event, amend) => {
    if (
      await props.prepareToCommit() && commitIsEnabled(amend)
    ) {
      try {
        await props.commit(
          props.messageBuffer.getText(),
          props.selectedCoAuthors,
          amend
        );
      } catch (e) {
        // Do nothing - error was taken care of in pipeline manager.
        if (!atom.isReleasedVersion()) {
          throw e;
        }
      }
    } else {
      // setFocus(CommitView.focus.EDITOR);
    }
  };

  const amendLastCommit = () => commit(null, true);

  const getRemainingCharacters = () => {
    if (!textEditorRef) return props.maximumCharacterLimit || '';
    if (textEditorRef.getCursorBufferPosition().row === 0) {
      return (props.maximumCharacterLimit - textEditorRef.lineTextForBufferRow(0).length).toString();
    } else {
      return '∞';
    }
  };

  const toggleCoAuthorInput = () => {
    setShowCoAuthorInput(prev => !prev);
    if (showCoAuthorInput()) {
      refCoAuthorSelect?.focus();
    } else {
      props.updateSelectedCoAuthors([]);
    }
  };

  let selectFormat = (item, type) => {

  };

  const modKey = process.platform === 'darwin' ? 'Cmd' : 'Ctrl';

  return (
    <div class="github-CommitView" ref={rootRef} data-key={key()}>
      <Commands
        registry={props.commands}
        target="atom-workspace"
      >
        <Command command="github-solidjs:commit" callback={commit} />
        <Command command="github-solidjs:amend-last-commit" callback={amendLastCommit} />
        <Command command="github-solidjs:toggle-expanded-commit-message-editor"
          callback={toggleExpandedCommitMessageEditor}
        />
      </Commands>
      <Commands
        registry={props.commands}
        target=".github-CommitView-coAuthorEditor"
      >
        <Command command="github-solidjs:selectbox-down" callback={proxyKeyCode(40)} />
        <Command command="github-solidjs:selectbox-up" callback={proxyKeyCode(38)} />
        <Command command="github-solidjs:selectbox-enter" callback={proxyKeyCode(13)} />
        <Command command="github-solidjs:selectbox-tab" callback={proxyKeyCode(9)} />
        <Command command="github-solidjs:selectbox-backspace" callback={proxyKeyCode(8)} />
        <Command command="github-solidjs:selectbox-pageup" callback={proxyKeyCode(33)} />
        <Command command="github-solidjs:selectbox-pagedown" callback={proxyKeyCode(34)} />
        <Command command="github-solidjs:selectbox-end" callback={proxyKeyCode(35)} />
        <Command command="github-solidjs:selectbox-home" callback={proxyKeyCode(36)} />
        <Command command="github-solidjs:selectbox-delete" callback={proxyKeyCode(46)} />
        <Command command="github-solidjs:selectbox-escape" callback={proxyKeyCode(27)} />
        <Command command="github-solidjs:co-author-exclude" callback={excludeCoAuthor} />
      </Commands>
      <Commands registry={props.commands} target=".github-CommitView-commitPreview">
        <Command command="github-solidjs:dive" callback={props.activateCommitPreview} />
      </Commands>

      <div class="github-CommitView-buttonWrapper">
        <button
          ref={commitPreviewButtonRef}
          class="github-CommitView-commitPreview github-CommitView-button btn"
          disabled={!props.stagedChangesExist}
          onClick={props.toggleCommitPreview}>
          {props.commitPreviewActive ? 'Hide All Staged Changes' : 'See All Staged Changes'}
        </button>
      </div>

      <div class={commitViewEditorClassNames}>
        <TextEditor
          ref={textEditorRef}
          refElement={textEditorElementRef}
          softWrapped={true}
          placeholderText="Commit message"
          lineNumberGutterVisible={false}
          showInvisibles={false}
          autoHeight={false}
          scrollPastEnd={false}
          buffer={props.messageBuffer}
          workspace={props.workspace}
          didChangeCursorPosition={didMoveCursor}
        />
        <button
          ref={coAuthorToggleButtonRef}
          class={coAuthorToggleButtonClassNames}
          onClick={toggleCoAuthorInput}>
          <CoAuthorToggleIcon focused={showCoAuthorInput()} />
        </button>
        <Tooltip
          manager={props.tooltips}
          target={coAuthorToggleButtonRef}
          title={`${showCoAuthorInput() ? 'Remove' : 'Add'} co-authors`}
          showDelay={TOOLTIP_DELAY}
        />
        <button
          ref={hardWrapToggleButtonRef}
          onClick={toggleHardWrap}
          class="github-CommitView-hardwrap hard-wrap-icons">
          <HardWrapIcon
            hardWrap={autoWrap()}
            notApplicable={isSingleLineMessage || props.deactivateCommitBox}
          />
        </button>
        <Tooltip
          manager={props.tooltips}
          target={hardWrapToggleButtonRef}
          class="github-CommitView-hardwrap-tooltip"
          title="Toggle hard wrap on commit"
          showDelay={TOOLTIP_DELAY}
        />
        <button
          ref={expandToggleButtonRef}
          class="github-CommitView-expandButton icon icon-screen-full"
          onClick={toggleExpandedCommitMessageEditor}
        />
        <Tooltip
          manager={props.tooltips}
          target={expandToggleButtonRef}
          class="github-CommitView-expandButton-tooltip"
          title="Expand commit message editor"
          showDelay={TOOLTIP_DELAY}
        />
      </div>

      <Show when={showCoAuthorForm()}>
        <CoAuthorForm
          ref={refCoAuthorForm}
          commands={props.commands}
          onSubmit={submitNewCoAuthor}
          onCancel={cancelNewCoAuthor}
          name={coAuthorInput()}
        />
      </Show>

      <Show when={showCoAuthorInput()}>
        <ObserveModel
          model={props.userStore}
          fetchData={store => store.getUsers()}
        >
          {
            (mentionableUsers) => {
              // TODO: Implement equivalent
              return (
                <Select
                  ref={refCoAuthorSelect}
                  class="github-CommitView-coAuthorEditor input-textarea native-key-bindings"
                  placeholder="Co-Authors"
                  options={mentionableUsers}
                />
              );
            }
          }
        </ObserveModel>
      </Show>

      <footer class="github-CommitView-bar">
        <Show when={showAbortMergeButton}>
          <button
            type="button"
            ref={abortMergeButtonRef}
            class="btn github-CommitView-button github-CommitView-abortMerge is-secondary"
            onClick={abortMerge}
          >
            Abort Merge
          </button>
        </Show>
        <button
          ref={commitButtonRef}
          class="github-CommitView-button github-CommitView-commit btn btn-primary native-key-bindings"
          onClick={commit}
          disabled={!commitIsEnabledIfNotAmending()}
        >
          {commitButtonText()}
        </button>
        <Show when={commitIsEnabledIfNotAmending()}>
          <Tooltip
            manager={props.tooltips}
            target={commitButtonRef}
            class="github-CommitView-button-tooltip"
            title={`${modKey}-enter to commit`}
            showDelay={TOOLTIP_DELAY}
          />
        </Show>
        <div class={remainingCharactersClassNames}>{remainingCharactersLabel()}</div>
      </footer>
    </div>
  );
}
