declare module '@pulsar-edit/what-the-status' {
  export type StatusCode = 'A' | 'M' | 'D' | 'U' | 'T' | 'R' | 'C';
  export type StatusName =
    | 'added'
    | 'modified'
    | 'deleted'
    | 'unmerged'
    | 'typechange'
    | 'renamed'
    | 'created';

  interface StatusNamesForStatusCodes {
    A: 'added';
    M: 'modified';
    D: 'deleted';
    U: 'unmerged';
    T: 'typechange';
    R: 'renamed';
    C: 'created';
  }

  export type StatusNameForStatusCode<T> = T extends StatusCode
    ? StatusNamesForStatusCodes[T]
    : never;

  export interface StatusEntry {
    filePath: string;
    origFilePath?: never;
    stagedStatus: StatusCode;
    unstagedStatus: StatusCode;
  }

  export interface ParseResult {
    branch?: {
      aheadBehind: {
        ahead: number | null;
        behind: number | null;
      };
    };
    changedEntries?: StatusEntry[];
    untrackedEntries?: StatusEntry[];
    renamedEntries?: (StatusEntry & { origFilePath: string })[];
    unmergedEntries?: StatusEntry[];
    ignoredEntries?: StatusEntry[];
  }

  export function parse(status: string): Promise<ParseResult>;
}
