type FileOptions = {
    path: string | null;
    mode?: string | null;
    symlink?: string | null;
};
export interface AbstractFile {
    getPath(): string | null;
    getMode(): string | null;
    getSymlink(): string | null;
    isSymlink(): boolean;
    isRegularFile(): boolean;
    isExecutable(): boolean;
    isPresent(): boolean;
    clone(options: Partial<FileOptions>): AbstractFile;
}
export default class File implements AbstractFile {
    static modes: {
        NORMAL: string;
        EXECUTABLE: string;
        SYMLINK: string;
        GITLINK: string;
    };
    path: string | null;
    mode: string | null;
    symlink: string | null;
    constructor({ path, mode, symlink }: FileOptions);
    getPath(): string | null;
    getMode(): string | null;
    getSymlink(): string | null;
    isSymlink(): boolean;
    isRegularFile(): boolean;
    isExecutable(): boolean;
    isPresent(): boolean;
    clone(opts?: Partial<FileOptions>): File;
}
export declare const NULL_FILE: {
    getPath(): null;
    getMode(): null;
    getSymlink(): null;
    isSymlink(): false;
    isRegularFile(): false;
    isExecutable(): false;
    isPresent(): false;
    clone(opts?: Partial<FileOptions>): AbstractFile;
};
export {};
