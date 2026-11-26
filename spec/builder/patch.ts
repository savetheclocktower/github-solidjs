// Builders for classes related to MultiFilePatches.
import { SimpleDiff, SimpleHunk } from '../../lib/git-shell-out-strategy';
import {
  BuildFilePatchOptions,
  buildMultiFilePatch
} from '../../lib/models/patch/builder';
import File from '../../lib/models/patch/file';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import { EXPANDED, RenderStatus } from '../../lib/models/patch/patch';

const UNSET = Symbol('unset');
type Unset = typeof UNSET;

export class MultiFilePatchBuilder {
  rawFilePatches: SimpleDiff[] = [];
  renderStatusOverrides: Record<string, RenderStatus> = {};

  addFilePatch(block: (fp: FilePatchBuilder) => void = () => {}) {
    const filePatch = new FilePatchBuilder();
    block(filePatch);
    const { raw, renderStatusOverrides } = filePatch.build();
    this.rawFilePatches.push(raw);
    this.renderStatusOverrides = Object.assign(
      this.renderStatusOverrides,
      renderStatusOverrides
    );
    return this;
  }

  build(opts = {}): { raw: SimpleDiff[]; multiFilePatch: MultiFilePatch } {
    const raw = this.rawFilePatches;
    const multiFilePatch = buildMultiFilePatch(raw as any, {
      renderStatusOverrides: this.renderStatusOverrides,
      ...opts
    });
    return { raw, multiFilePatch };
  }
}

export class FilePatchBuilder {
  _oldPath: string | null = 'file';
  _oldMode: string | null = File.modes.NORMAL;
  _oldSymlink: string | null = null;
  _newPath: string | null | Unset = UNSET;
  _newMode: string | null | Unset = UNSET;
  _newSymlink: string | null = null;

  patchBuilder = new PatchBuilder();

  setOldFile(block: (fb: FileBuilder) => unknown) {
    const file = new FileBuilder();
    block(file);
    const rawFile = file.build();
    this._oldPath = rawFile.path;
    this._oldMode = rawFile.mode;
    if (rawFile.symlink) {
      this.empty();
      this._oldSymlink = rawFile.symlink;
    }
    return this;
  }

  nullOldFile() {
    this._oldPath = null;
    this._oldMode = null;
    this._oldSymlink = null;
    return this;
  }

  setNewFile(block: (fb: FileBuilder) => unknown) {
    const file = new FileBuilder();
    block(file);
    const rawFile = file.build();
    this._newPath = rawFile.path;
    this._newMode = rawFile.mode;
    if (rawFile.symlink) {
      this.empty();
      this._newSymlink = rawFile.symlink;
    }
    return this;
  }

  nullNewFile() {
    this._newPath = null;
    this._newMode = null;
    this._newSymlink = null;
    return this;
  }

  status(st: string) {
    this.patchBuilder.status(st);
    return this;
  }

  renderStatus(rs: RenderStatus) {
    this.patchBuilder.renderStatus(rs);
    return this;
  }

  addHunk(block?: (hb: HunkBuilder) => void) {
    this.patchBuilder.addHunk(block);
    return this;
  }

  empty() {
    this.patchBuilder.empty();
    return this;
  }

  build(opts = {}) {
    const { raw: rawPatch } = this.patchBuilder.build();
    const renderStatusOverrides: Record<string, RenderStatus> = {};
    // An added file has no old path (see `nullOldFile`), so no override.
    if (this._oldPath != null) {
      renderStatusOverrides[this._oldPath] = rawPatch.renderStatus;
    }

    if (this._newPath === UNSET) {
      this._newPath = this._oldPath;
    }

    if (this._newMode === UNSET) {
      this._newMode = this._oldMode;
    }

    if (this._oldSymlink !== null || this._newSymlink !== null) {
      if (rawPatch.hunks.length > 0) {
        throw new Error('Cannot have both a symlink target and hunk content');
      }

      const hb = new HunkBuilder();
      if (this._oldSymlink !== null) {
        hb.deleted(this._oldSymlink);
        hb.noNewline();
      }
      if (this._newSymlink !== null) {
        hb.added(this._newSymlink);
        hb.noNewline();
      }

      rawPatch.hunks = [hb.build().raw];
    }

    const option = {
      renderStatusOverrides,
      ...opts
    };

    const raw = {
      oldPath: this._oldPath,
      oldMode: this._oldMode,
      newPath: this._newPath,
      newMode: this._newMode,
      ...rawPatch,
      binary: false
    };

    const mfp = buildMultiFilePatch([raw as any], option);
    const [filePatch] = mfp.getFilePatches();

    return {
      raw,
      filePatch,
      renderStatusOverrides
    };
  }
}

export class FileBuilder {
  _path: string;
  _mode: string;
  _symlink: string | null;

  constructor() {
    this._path = 'file.txt';
    this._mode = File.modes.NORMAL;
    this._symlink = null;
  }

  path(thePath: string) {
    this._path = thePath;
    return this;
  }

  mode(theMode: string) {
    this._mode = theMode;
    return this;
  }

  executable() {
    return this.mode(File.modes.EXECUTABLE);
  }

  symlinkTo(destinationPath: string) {
    this._symlink = destinationPath;
    return this.mode(File.modes.SYMLINK);
  }

  build() {
    return { path: this._path, mode: this._mode, symlink: this._symlink };
  }
}

class PatchBuilder {
  _status: string;
  _renderStatus: RenderStatus;
  rawHunks: SimpleHunk[];
  drift: number;
  explicitlyEmpty: boolean;

  constructor() {
    this._status = 'modified';
    this._renderStatus = EXPANDED;
    this.rawHunks = [];
    this.drift = 0;
    this.explicitlyEmpty = false;
  }

  status(st: string) {
    if (['modified', 'added', 'deleted', 'renamed'].indexOf(st) === -1) {
      throw new Error(
        `Unrecognized status: ${st} (must be 'modified', 'added' or 'deleted')`
      );
    }

    this._status = st;
    return this;
  }

  renderStatus(status: RenderStatus) {
    this._renderStatus = status;
    return this;
  }

  addHunk(block: (hb: HunkBuilder) => void = () => {}) {
    const builder = new HunkBuilder(this.drift);
    block(builder);
    const { raw, drift } = builder.build();
    this.rawHunks.push(raw);
    this.drift = drift;
    return this;
  }

  empty() {
    this.explicitlyEmpty = true;
    return this;
  }

  build(opt: Partial<BuildFilePatchOptions> = {}) {
    if (this.rawHunks.length === 0 && !this.explicitlyEmpty) {
      if (this._status === 'modified') {
        this.addHunk((hunk) =>
          hunk
            .oldRow(1)
            .unchanged('0000')
            .added('0001')
            .deleted('0002')
            .unchanged('0003')
        );
        this.addHunk((hunk) =>
          hunk
            .oldRow(10)
            .unchanged('0004')
            .added('0005')
            .deleted('0006')
            .unchanged('0007')
        );
      } else if (this._status === 'added') {
        this.addHunk((hunk) =>
          hunk.oldRow(1).added('0000', '0001', '0002', '0003')
        );
      } else if (this._status === 'deleted') {
        this.addHunk((hunk) =>
          hunk.oldRow(1).deleted('0000', '0001', '0002', '0003')
        );
      }
    }

    const raw = {
      status: this._status,
      hunks: this.rawHunks,
      renderStatus: this._renderStatus
    };

    const mfp = buildMultiFilePatch(
      [
        {
          oldPath: 'file',
          oldMode: File.modes.NORMAL,
          newPath: 'file',
          newMode: File.modes.NORMAL,
          ...raw,
          binary: false
        } as any
      ],
      {
        renderStatusOverrides: { file: this._renderStatus },
        ...opt
      }
    );
    const [filePatch] = mfp.getFilePatches();
    const patch = filePatch.getPatch();

    return { raw, patch };
  }
}

export class HunkBuilder {
  drift: number;
  oldStartRow: number;
  oldRowCount: number | null = null;
  newStartRow: number | null = null;
  newRowCount: number | null = null;
  sectionHeading: string;
  lines: string[];

  constructor(drift = 0) {
    this.drift = drift;

    this.oldStartRow = 0;
    this.oldRowCount = null;
    this.newStartRow = null;
    this.newRowCount = null;

    this.sectionHeading = "don't care";

    this.lines = [];
  }

  oldRow(rowNumber: number) {
    this.oldStartRow = rowNumber;
    return this;
  }

  unchanged(...lines: string[]) {
    for (const line of lines) {
      this.lines.push(` ${line}`);
    }
    return this;
  }

  added(...lines: string[]) {
    for (const line of lines) {
      this.lines.push(`+${line}`);
    }
    return this;
  }

  deleted(...lines: string[]) {
    for (const line of lines) {
      this.lines.push(`-${line}`);
    }
    return this;
  }

  noNewline() {
    this.lines.push('\\ No newline at end of file');
    return this;
  }

  build() {
    if (this.lines.length === 0) {
      this.unchanged('0000').added('0001').deleted('0002').unchanged('0003');
    }

    if (this.oldRowCount === null) {
      this.oldRowCount = this.lines.filter((line) => /^[ -]/.test(line)).length;
    }

    if (this.newStartRow === null) {
      this.newStartRow = this.oldStartRow + this.drift;
    }

    if (this.newRowCount === null) {
      this.newRowCount = this.lines.filter((line) => /^[ +]/.test(line)).length;
    }

    const raw = {
      oldStartLine: this.oldStartRow,
      oldLineCount: this.oldRowCount,
      newStartLine: this.newStartRow,
      newLineCount: this.newRowCount,
      heading: this.sectionHeading,
      lines: this.lines
    };

    const mfp = buildMultiFilePatch([
      {
        oldPath: 'file',
        oldMode: File.modes.NORMAL,
        newPath: 'file',
        newMode: File.modes.NORMAL,
        status: 'modified',
        hunks: [raw],
        binary: false
      }
    ]);
    const [fp] = mfp.getFilePatches();
    const [hunk] = fp.getHunks();

    return {
      raw,
      hunk,
      drift: this.drift + this.newRowCount - this.oldRowCount
    };
  }
}

export function multiFilePatchBuilder() {
  return new MultiFilePatchBuilder();
}

export function filePatchBuilder() {
  return new FilePatchBuilder();
}

export function patchBuilder() {
  return new PatchBuilder();
}

export function hunkBuilder() {
  return new HunkBuilder();
}
