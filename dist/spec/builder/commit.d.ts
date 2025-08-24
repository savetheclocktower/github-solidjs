import { AbstractAuthor } from '../../lib/models/author';
import Commit from '../../lib/models/commit';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import { MultiFilePatchBuilder } from './patch';
declare class CommitBuilder {
    _sha: string;
    _author: AbstractAuthor;
    _authorDate: number;
    _coAuthors: AbstractAuthor[];
    _messageSubject: string;
    _messageBody: string;
    _multiFileDiff: MultiFilePatch | null;
    constructor();
    sha(newSha: string): this;
    addAuthor(newEmail: string, newName: string): this;
    authorDate(timestamp: number): this;
    messageSubject(subject: string): this;
    messageBody(body: string): this;
    setMultiFileDiff(block?: (b: MultiFilePatchBuilder) => void): this;
    addCoAuthor(email: string, name: string): this;
    build(): Commit;
}
export declare function commitBuilder(): CommitBuilder;
export {};
