import { CommandRegistry, Config, KeymapManager, TextEditor, TooltipManager, Workspace } from 'atom';
import { AbstractPaneItem, OpenItem } from '../atom/pane-item';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';
export type ChangedFileItem = AbstractPaneItem;
export interface ChangedFileItemViewProps {
    workdirContextPool: WorkdirContextPool;
    commands: CommandRegistry;
    config: Config;
    keymaps: KeymapManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    discardLines(patch: MultiFilePatch, chosenRows: Set<number>, repository: Repository): unknown;
    undoLastDiscard(filePath: string, repository: Repository): void;
    surfaceFileAtPath(filePath: string, stagingStatus: 'staged' | 'unstaged'): void;
}
declare function ChangedFileItemView(props: ChangedFileItemViewProps): import("solid-js").JSX.Element;
declare const ChangedFileItemObj: {
    is(item: any): item is ChangedFileItem;
    URI_PATTERN: string;
    buildURI(relPath: string, workingDirectory: string, stagingStatus: string): string;
    OVERRIDES: (item: OpenItem) => {
        isChangedFileItem: boolean;
        isFilePatchItem(): boolean;
        embeddedEditor: null;
        isDestroyed: boolean;
        hasTerminatedPendingState: boolean;
        terminatePendingState(): void;
        onDidTerminatePendingState(callback: () => unknown): import("event-kit").Disposable;
        destroy(): void;
        onDidDestroy(callback: () => unknown): import("event-kit").Disposable;
        didEmbedTextEditor(textEditor: TextEditor): void;
        observeEmbeddedTextEditor(callback: (editor: TextEditor) => unknown): any;
        setSerializer(serializer: () => Record<string, unknown>): void;
        serialize(): Record<string, unknown> | undefined;
    };
    View: typeof ChangedFileItemView;
};
export default ChangedFileItemObj;
