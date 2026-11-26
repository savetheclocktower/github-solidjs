import { TextEditor } from 'atom';
export interface AbstractAdapter {
    getCurrentRow(): number;
    getCurrentLine(): string | undefined;
    advanceRow(): void;
    isAtEnd(): boolean;
}
/**
 * Input adapter to facilitate parsing conflicts from text loaded into an
 * editor.
 */
export declare class EditorAdapter implements AbstractAdapter {
    editor: TextEditor;
    currentRow: number;
    constructor(editor: TextEditor, startRow: number);
    getCurrentRow(): number;
    getCurrentLine(): string;
    advanceRow(): void;
    isAtEnd(): boolean;
}
/**
 * Input adapter for parsing conflicts from a chunk of text arriving from a
 * `ReadStream`.
 */
export declare class ChunkAdapter implements AbstractAdapter {
    chunk: string;
    lineEndRx: RegExp;
    lineStartPosition: number;
    eof: boolean;
    currentLine?: string;
    private row;
    private countedTo;
    constructor(chunk: string);
    advanceTo(pattern: RegExp): boolean;
    /**
     * The current row within this chunk. Counted on demand, since `advanceTo`
     * can skip any number of lines; the current line only ever moves forward,
     * so each line break is counted once.
     */
    getCurrentRow(): number;
    getCurrentLine(): string | undefined;
    advanceRow(): void;
    isAtEnd(): boolean;
    getLastPartialMarker(): string;
}
