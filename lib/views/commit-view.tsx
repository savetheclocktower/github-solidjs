import { Select } from '@thisbeyond/solid-select';
import {
  CommandRegistry,
  CompositeDisposable,
  Config,
  TextBuffer,
  TextEditor,
  TextEditorComponent,
  TextEditorElement,
  TooltipManager,
  Workspace
} from 'atom';
import classnames from 'classnames';
import {
  Match,
  Show,
  Switch,
  createMemo,
  createSignal,
  onCleanup,
  onMount
} from 'solid-js';

import AtomTextEditor from '../atom/atom-text-editor';
import Commands, { Command } from '../atom/commands';
import Tooltip from '../atom/tooltip';

import Author, { AbstractAuthor } from '../models/author';
import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import UserStore from '../models/user-store';

import { LINE_ENDING_REGEX } from '../helpers';

// import { FocusManager } from '../hooks/use-focus-management';
import CoAuthorForm from './co-author-form';
import ObserveModel from './observe-model';

// import RecentCommitsView from './recent-commits-view';
// import { focus as recentCommitsViewFocus } from './recent-commits-view';
// import StagingView from './staging-view';
// import { focus as stagingViewFocus } from './staging-view';

const TOOLTIP_DELAY = 200;

class FakeKeyDownEvent<T = null> extends CustomEvent<T> {
  keyCode: number;
  constructor(kCode: number) {
    super('keydown', {});
    this.keyCode = kCode;
  }
}

export const focus = {
  states: {
    COMMIT_PREVIEW_BUTTON: Symbol('commit-preview-button'),
    EDITOR: Symbol('commit-editor'),
    COAUTHOR_INPUT: Symbol('coauthor-input'),
    ABORT_MERGE_BUTTON: Symbol('commit-abort-merge-button'),
    COMMIT_BUTTON: Symbol('commit-button'),
    LAST_FOCUS: Symbol('last-focus')
  }
};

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
  const svgPath =
    'M9.875 2.125H12v1.75H9.875V6h-1.75V3.875H6v-1.75h2.125V0h1.75v2.125zM6 6.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5V6c0-1.316 2-2 2-2s.114-.204 0-.5c-.42-.31-.472-.795-.5-2C1.587.293 2.434 0 3 0s1.413.293 1.5 1.5c-.028 1.205-.08 1.69-.5 2-.114.295 0 .5 0 .5s2 .684 2 2v.5z';
  const classNames = classnames('github-CommitView-coAuthorToggleIcon', {
    focused: props.focused
  });
  return (
    <svg
      class={classNames}
      viewBox="0 0 12 7"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Add or remove co-authors</title>
      <path d={svgPath} />
    </svg>
  );
}

function HardWrapIcon(props) {
  const svgPaths = {
    hardWrapEnabled: {
      path1:
        'M7.058 10.2h-.975v2.4L2 9l4.083-3.6v2.4h.97l1.202 1.203L7.058 10.2zm2.525-4.865V4.2h2.334v1.14l-1.164 1.165-1.17-1.17z',
      path2:
        'M7.842 6.94l2.063 2.063-2.122 2.12.908.91 2.123-2.123 1.98 1.98.85-.848L11.58 8.98l2.12-2.123-.824-.825-2.122 2.12-2.062-2.06z'
    },
    hardWrapDisabled: {
      path1:
        'M11.917 8.4c0 .99-.788 1.8-1.75 1.8H6.083v2.4L2 9l4.083-3.6v2.4h3.5V4.2h2.334v4.2z'
    }
  };

  let classNames = classnames('icon', {
    hardwrap: props.hardWrap,
    'icon-hardwrap-enabled': props.hardWrap,
    'no-hardwrap': !props.hardWrap,
    'icon-hardwrap-disabled': !props.hardWrap,
    hidden: props.notApplicable || !props.hardWrap
  });

  return (
    <Show when={!props.notApplicable}>
      <div class={classNames}>
        <Show when={props.hardWrap}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d={svgPaths.hardWrapDisabled.path1} fill-rule="evenodd" />
          </svg>
        </Show>
        <Show when={!props.hardWrap}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g fill-rule="evenodd">
              <path d={svgPaths.hardWrapEnabled.path1} />
              <path fill-rule="nonzero" d={svgPaths.hardWrapEnabled.path2} />
            </g>
          </svg>
        </Show>
      </div>
    </Show>
  );
}

interface CommitViewProps {
  commands: CommandRegistry;
  config: Config;
  tooltips: TooltipManager;
  workspace: Workspace;

  lastCommit: AbstractCommit;
  currentBranch: AbstractBranch;
  isMerging: boolean;
  mergeConflictsExist: boolean;
  stagedChangesExist: boolean;
  isCommitting: boolean;
  commitPreviewActive: boolean;
  deactivateCommitBox: boolean;
  maximumCharacterLimit: number;
  messageBuffer: TextBuffer;
  userStore: UserStore;
  selectedCoAuthors?: AbstractAuthor[];

  updateSelectedCoAuthors?(
    selectedCoAuthors: AbstractAuthor[],
    newCoAuthor?: AbstractAuthor
  ): void;
  commit(
    message: string,
    coAuthors: AbstractAuthor[],
    options: { amend?: boolean }
  ): unknown;
  abortMerge(): void;
  prepareToCommit(): unknown;
  toggleExpandedCommitMessageEditor(text: string): unknown;
  toggleCommitPreview(): unknown;
  activateCommitPreview(): unknown;
}

export default function CommitView(props: CommitViewProps) {
  const [key, setKey] = createSignal(0);
  const [showWorking, setShowWorking] = createSignal(false);
  const [showCoAuthorInput, setShowCoAuthorInput] = createSignal(false);
  const [showCoAuthorForm, setShowCoAuthorForm] = createSignal(false);
  const [coAuthorInput, setCoAuthorInput] = createSignal('');

  const [autoWrap, setAutoWrap] = createSignal<boolean>(false);
  const [messageBuffer, setMessageBuffer] = createSignal(null);
  const [commitMessageText, setCommitMessageText] = createSignal('');

  const [charactersOnFirstRow, setCharactersOnFirstRow] = createSignal(0);
  const [isCursorOnFirstRow, setIsCursorOnFirstRow] = createSignal(true);

  let refRoot: HTMLDivElement | undefined;

  const subscriptions = new CompositeDisposable();

  // const focusManager = new FocusManager(refRoot);

  // const advanceFocusFrom = (currentFocus) => {
  //   const f = focus;
  //
  //   let next = null;
  //   switch (currentFocus) {
  //     case f.COMMIT_PREVIEW_BUTTON:
  //       next = f.EDITOR;
  //       break;
  //     case f.EDITOR:
  //       if (showCoAuthorInput()) {
  //         next = f.COAUTHOR_INPUT;
  //       } else if (props.isMerging) {
  //         next = f.ABORT_MERGE_BUTTON;
  //       } else if (commitIsEnabled(false)) {
  //         next = f.COMMIT_BUTTON;
  //       } else {
  //         next = recentCommitsViewFocus.firstFocus;
  //       }
  //       break;
  //     case f.COAUTHOR_INPUT:
  //       if (props.isMerging) {
  //         next = f.ABORT_MERGE_BUTTON;
  //       } else if (commitIsEnabled(false)) {
  //         next = f.COMMIT_BUTTON;
  //       } else {
  //         next = recentCommitsViewFocus.firstFocus;
  //       }
  //       break;
  //     case f.ABORT_MERGE_BUTTON:
  //       next = commitIsEnabled(false)
  //         ? f.COMMIT_BUTTON
  //         : recentCommitsViewFocus.firstFocus;
  //       break;
  //     case f.COMMIT_BUTTON:
  //       next = recentCommitsViewFocus.firstFocus;
  //       break;
  //   }
  //
  //   return Promise.resolve(next);
  // };
  //
  // const retreatFocusFrom = (currentFocus) => {
  //   const f = this.constructor.focus;
  //
  //   let previous = null;
  //   switch (currentFocus) {
  //     case f.COMMIT_BUTTON:
  //       if (props.isMerging) {
  //         previous = f.ABORT_MERGE_BUTTON;
  //       } else if (showCoAuthorInput()) {
  //         previous = f.COAUTHOR_INPUT;
  //       } else {
  //         previous = f.EDITOR;
  //       }
  //       break;
  //     case f.ABORT_MERGE_BUTTON:
  //       previous = showCoAuthorInput() ? f.COAUTHOR_INPUT : f.EDITOR;
  //       break;
  //     case f.COAUTHOR_INPUT:
  //       previous = f.EDITOR;
  //       break;
  //     case f.EDITOR:
  //       previous = f.COMMIT_PREVIEW_BUTTON;
  //       break;
  //     case f.COMMIT_PREVIEW_BUTTON:
  //       previous = stagingViewFocus.lastFocus;
  //       break;
  //   }
  //
  //   return Promise.resolve(previous);
  // };
  //
  // const setFocus = (currentFocus) => {
  //   let fallback = false;
  //   const focusElement = (element) => {
  //     if (!element) return false;
  //     element.focus();
  //     return true;
  //   };
  //
  //   if (currentFocus === focus.states.COMMIT_PREVIEW_BUTTON) {
  //     if (focusElement(refCommitPreviewButton)) {
  //       return true;
  //     }
  //   }
  //
  //   if (currentFocus === focus.states.EDITOR) {
  //     if (refEditorComponent) {
  //       if (props.messageBuffer.getText().length > 0 && !isValidMessage()) {
  //         // There is likely a commit message template present. We want the
  //         // cursor to be at the beginning, not at the end of the template.
  //
  //         // @ts-ignore
  //         refEditorComponent.getModel().setCursorBufferPosition([0, 0]);
  //         // @ts-ignore
  //         refEditorComponent.getElement().focus();
  //         return true;
  //       }
  //     }
  //   }
  //
  //   if (currentFocus === focus.states.ABORT_MERGE_BUTTON) {
  //     if (focusElement(refAbortMergeButton)) {
  //       return true;
  //     }
  //     fallback = true;
  //   }
  //
  //   if (currentFocus === focus.states.COMMIT_BUTTON) {
  //     if (focusElement(refCommitButton)) {
  //       return true;
  //     }
  //     fallback = true;
  //   }
  //
  //   if (currentFocus === focus.states.COAUTHOR_INPUT) {
  //     if (focusElement(refCoAuthorSelect)) {
  //       return true;
  //     }
  //     fallback = true;
  //   }
  //
  //   if (currentFocus === focus.lastFocus) {
  //     if (commitIsEnabled(false)) {
  //       return setFocus(focus.states.COMMIT_BUTTON);
  //     } else if (props.isMerging) {
  //       return setFocus(focus.states.ABORT_MERGE_BUTTON);
  //     } else if (showCoAuthorInput()) {
  //       return setFocus(focus.states.COAUTHOR_INPUT);
  //     } else {
  //       return setFocus(focus.states.EDITOR);
  //     }
  //   }
  //
  //   if (fallback && refEditorComponent) {
  //     // @ts-ignore
  //     refEditorComponent.getElement().focus();
  //     return true;
  //   }
  //
  //   return false;
  // };

  // const getFocus = (element) => {
  //   if (!refRoot) return null;
  //   return refRoot.contains(element) ? stagingViewFocus.states.STAGING : null;
  // };
  //
  // focusManager.setOverrides({
  //   advanceFocusFrom,
  //   retreatFocusFrom,
  //   getFocus,
  //   setFocus
  // });

  // console.log('[CommitView] props:', props);

  const forceUpdate = () => setKey((prev) => prev + 1);

  const didMoveCursor = () => forceUpdate();

  let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

  const scheduleShowWorking = (props) => {
    if (props.isCommitting) {
      if (!showWorking() && timeoutHandle === null) {
        timeoutHandle = setTimeout(() => {
          timeoutHandle = null;
          setShowWorking(true);
        }, 1000);
      }
    } else {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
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
        ({ newValue }) => setAutoWrap(newValue)
      )
      // props.messageBuffer.onDidChange((event) =>
      //   setMessageBuffer(event.newB)
      // )
    );
    if (textEditorRef) {
      subscriptions.add(
        textEditorRef.onDidChange(() => {
          setCharactersOnFirstRow(textEditorRef.lineTextForBufferRow(0).length);
        }),
        textEditorRef.onDidChangeCursorPosition(({ newBufferPosition }) => {
          setIsCursorOnFirstRow(newBufferPosition.row === 0);
        })
      );
    }
  });

  onCleanup(() => {
    subscriptions.dispose();
  });

  const remainingCharacters = createMemo(() => {
    return props.maximumCharacterLimit - charactersOnFirstRow();
  });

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
  });

  // TODO
  // const scheduleShowWorking = () => {
  //   if (props.isCommitting) {
  //     if (!showWorking())
  //   }
  // }

  const isValidMessage = () =>
    props.messageBuffer.getText().replace(/^#.*$/gm, '').trim().length !== 0;
  const isSingleLineMessage = () =>
    props.messageBuffer.getText().split(LINE_ENDING_REGEX).length === 1;

  const commitIsEnabledIfAmending = createMemo(() => {
    return (
      !props.isCommitting &&
      !props.mergeConflictsExist &&
      props.lastCommit?.isPresent() &&
      (props.deactivateCommitBox || true)
    );
  });

  const commitIsEnabledIfNotAmending = createMemo(() => {
    return (
      !props.isCommitting &&
      props.stagedChangesExist &&
      !props.mergeConflictsExist &&
      props.lastCommit?.isPresent() &&
      (props.deactivateCommitBox || isValidMessage)
    );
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

  const matchAuthors = (
    authors: AbstractAuthor[],
    filterText: string,
    selectedAuthors: AbstractAuthor[]
  ) => {
    let matchedAuthors = authors.filter((author) => {
      let isAlreadySelected =
        selectedAuthors &&
        selectedAuthors.find((selected) => selected.isEqual(author));
      let matchesFilter = [
        author.getLogin(),
        author.getFullName(),
        author.getEmail()
      ].some(
        (field) =>
          field && field.toLowerCase().includes(filterText.toLowerCase())
      );
      return !isAlreadySelected && matchesFilter;
    });
    matchedAuthors.push(Author.createNew('Add new author', filterText));
    return matchedAuthors;
  };

  const handleSelectedCoAuthorsChanged = (
    selectedCoAuthors: AbstractAuthor[]
  ) => {
    let newAuthor = selectedCoAuthors.find((author) => author.isNew());

    if (newAuthor) {
      setCoAuthorInput(newAuthor.getFullName());
      setShowCoAuthorForm(true);
    } else {
      props.updateSelectedCoAuthors?.(selectedCoAuthors);
    }
  };

  const submitNewCoAuthor = (newAuthor) => {
    props.updateSelectedCoAuthors?.(props.selectedCoAuthors ?? [], newAuthor);
    setShowCoAuthorForm(false);
  };

  const cancelNewCoAuthor = () => setShowCoAuthorForm(false);

  let refCommitPreviewButton: HTMLButtonElement | undefined;
  let refExpandButton: HTMLButtonElement | undefined;
  let refCommitButton: HTMLButtonElement | undefined;
  let refHardWrapButton: HTMLButtonElement | undefined;
  let refAbortMergeButton: HTMLButtonElement | undefined;
  let refCoAuthorToggle: HTMLButtonElement | undefined;

  let refCoAuthorSelect: HTMLInputElement | undefined;

  let refCoAuthorForm: HTMLFormElement | undefined;
  let refEditorComponent: TextEditorComponent | undefined;
  let refEditorModel: TextEditor | undefined;

  const excludeCoAuthor = () => {
    const author: AbstractAuthor | null = null;
    // TODO
    // const author = refCoAuthorSelect?.getFocusedOption() ?? null;
    if (!author || (author as AbstractAuthor).isNew()) {
      return;
    }

    let excluded = props.config.get('github.excludedUsers');
    if (excluded !== '') {
      excluded += ', ';
    }
    excluded += (author as AbstractAuthor).getEmail();
    props.config.set('github.excludedUsers', excluded);
  };

  const hasFocus = () => {
    return refRoot?.contains(document.activeElement);
  };

  const proxyKeyCode = (keyCode) => {
    return (event) => {
      if (!refCoAuthorSelect) return;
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

  let commitPreviewButtonRef;
  let coAuthorToggleButtonRef;
  let hardWrapToggleButtonRef;
  let expandToggleButtonRef;
  let abortMergeButtonRef;
  let commitButtonRef;
  let textEditorRef: TextEditor | undefined;
  let textEditorElementRef: TextEditorElement | undefined;

  const [textEditorAttached, setTextEditorAttached] = createSignal(false);
  const onDidAttachTextEditor = () => {
    setTextEditorAttached(true);
  };

  const commitViewEditorClassNames = classnames('github-CommitView-editor', {
    'is-expanded': props.deactivateCommitBox
  });
  const coAuthorToggleButtonClassNames = classnames(
    'github-CommitView-coAuthorToggle',
    {
      focused: showCoAuthorInput()
    }
  );
  const remainingCharactersClassNames = classnames(
    'github-CommitView-remaining-characters',
    remainingCharactersClassName
  );

  const showAbortMergeButton = props.isMerging;

  const toggleHardWrap = () => {
    const currentSetting = props.config.get(
      'github.automaticCommitMessageWrapping'
    );
    props.config.set('github.automaticCommitMessageWrapping', !currentSetting);
  };

  const commitIsEnabled = (amend: boolean = false) => {
    return (
      !props.isCommitting &&
      (amend || props.stagedChangesExist) &&
      !props.mergeConflictsExist &&
      props.lastCommit.isPresent() &&
      (props.deactivateCommitBox || amend || isValidMessage())
    );
  };

  const commit = async (
    _event: Event | null = null,
    amend: boolean = false
  ) => {
    if ((await props.prepareToCommit()) && commitIsEnabled(amend)) {
      try {
        await props.commit(
          props.messageBuffer.getText(),
          props.selectedCoAuthors ?? [],
          { amend }
        );
      } catch (e) {
        // Do nothing - error was taken care of in pipeline manager.
        if (!atom.isReleasedVersion()) {
          throw e;
        }
      }
    } else {
      // setFocus(focus.states.EDITOR);
    }
  };

  const amendLastCommit = () => commit(null, true);

  const toggleCoAuthorInput = () => {
    setShowCoAuthorInput((prev) => !prev);
    if (showCoAuthorInput()) {
      refCoAuthorSelect?.focus();
    } else {
      props.updateSelectedCoAuthors?.([]);
    }
  };

  let selectFormat = (_item, _type) => {
    // TODO
  };

  const modKey = process.platform === 'darwin' ? 'Cmd' : 'Ctrl';

  return (
    <div class="github-CommitView" ref={refRoot} data-key={key()}>
      <Commands registry={props.commands} target="atom-workspace">
        <Command command="github-solidjs:commit" callback={() => commit()} />
        <Command
          command="github-solidjs:amend-last-commit"
          callback={amendLastCommit}
        />
        <Command
          command="github-solidjs:toggle-expanded-commit-message-editor"
          callback={toggleExpandedCommitMessageEditor}
        />
      </Commands>
      <Commands
        registry={props.commands}
        target=".github-CommitView-coAuthorEditor"
      >
        <Command
          command="github-solidjs:selectbox-down"
          callback={proxyKeyCode(40)}
        />
        <Command
          command="github-solidjs:selectbox-up"
          callback={proxyKeyCode(38)}
        />
        <Command
          command="github-solidjs:selectbox-enter"
          callback={proxyKeyCode(13)}
        />
        <Command
          command="github-solidjs:selectbox-tab"
          callback={proxyKeyCode(9)}
        />
        <Command
          command="github-solidjs:selectbox-backspace"
          callback={proxyKeyCode(8)}
        />
        <Command
          command="github-solidjs:selectbox-pageup"
          callback={proxyKeyCode(33)}
        />
        <Command
          command="github-solidjs:selectbox-pagedown"
          callback={proxyKeyCode(34)}
        />
        <Command
          command="github-solidjs:selectbox-end"
          callback={proxyKeyCode(35)}
        />
        <Command
          command="github-solidjs:selectbox-home"
          callback={proxyKeyCode(36)}
        />
        <Command
          command="github-solidjs:selectbox-delete"
          callback={proxyKeyCode(46)}
        />
        <Command
          command="github-solidjs:selectbox-escape"
          callback={proxyKeyCode(27)}
        />
        <Command
          command="github-solidjs:co-author-exclude"
          callback={excludeCoAuthor}
        />
      </Commands>
      <Commands
        registry={props.commands}
        target=".github-CommitView-commitPreview"
      >
        <Command
          command="github-solidjs:dive"
          callback={props.activateCommitPreview}
        />
      </Commands>

      <div class="github-CommitView-buttonWrapper">
        <button
          ref={commitPreviewButtonRef}
          class="github-CommitView-commitPreview github-CommitView-button btn"
          disabled={!props.stagedChangesExist}
          onClick={props.toggleCommitPreview}
        >
          {props.commitPreviewActive
            ? 'Hide All Staged Changes'
            : 'See All Staged Changes'}
        </button>
      </div>

      <div class={commitViewEditorClassNames}>
        <AtomTextEditor
          ref={textEditorElementRef}
          refModel={textEditorRef}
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
          onClick={toggleCoAuthorInput}
        >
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
          class="github-CommitView-hardwrap hard-wrap-icons"
        >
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
          fetchData={() => Promise.resolve(props.userStore.getUsers())}
        >
          {(mentionableUsers: AbstractAuthor[]) => {
            // TODO: Implement equivalent
            return (
              <Select
                ref={refCoAuthorSelect}
                class="github-CommitView-coAuthorEditor input-textarea native-key-bindings"
                placeholder="Co-Authors"
                options={mentionableUsers}
              />
            );
          }}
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
        <div class={remainingCharactersClassNames}>
          {remainingCharactersLabel()}
        </div>
      </footer>
    </div>
  );
}
