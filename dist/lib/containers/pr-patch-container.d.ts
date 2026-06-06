import { Emitter } from 'atom';
import { JSX } from 'solid-js/jsx-runtime';
import { Endpoint } from '../models/endpoint';
import MultiFilePatch from '../models/patch/multi-file-patch';
import { Nullable } from '../types/util';
interface FetchPullRequestPatchOptions {
    owner: string;
    repo: string;
    number: number;
    endpoint: Endpoint;
    token: string | null;
    largeDiffThreshold: number;
}
declare class FetchPatchError extends Error {
    name: string;
    originalError?: unknown;
    static is(item: any): item is FetchPatchError;
    constructor(message: string, originalError?: unknown);
}
type CursorBundle = Nullable<{
    url: string;
    patch: MultiFilePatch;
    etag: string;
}>;
export declare class PullRequestPatchFetcher {
    #private;
    owner: string;
    repo: string;
    number: number;
    endpoint: Endpoint;
    token: string | null;
    largeDiffThreshold: number;
    lastCursor: CursorBundle;
    multiFilePatch: MultiFilePatch | null;
    error: FetchPatchError | null;
    result: MultiFilePatch | FetchPatchError | null;
    abortController: AbortController;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    constructor({ owner, repo, number, endpoint, token, largeDiffThreshold }: FetchPullRequestPatchOptions);
    setResult(result: MultiFilePatch | null): void;
    setNewToken(newToken: string | null): void;
    onDidChangeResult(callback: (patch: MultiFilePatch) => unknown): import("atom").Disposable;
    setError(error: FetchPatchError | null): void;
    onDidEmitError(callback: (error: FetchPatchError) => unknown): import("atom").Disposable;
    fetch(last?: CursorBundle): Promise<MultiFilePatch | null>;
}
interface PullRequestPatchContainerProps {
    owner: string;
    repo: string;
    number: number;
    endpoint: Endpoint;
    token: string;
    refetch?: boolean;
    largeDiffThreshold?: number;
    children(error: string | null, patch: MultiFilePatch | null): JSX.Element;
}
export default function PullRequestPatchContainer(props: PullRequestPatchContainerProps): JSX.Element;
export {};
