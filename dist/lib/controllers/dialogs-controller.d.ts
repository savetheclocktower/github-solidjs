import GithubLoginModel from '../models/github-login-model';
import { CredentialAnswer, CredentialQuery } from '../git-prompt-server';
import { EMPTY_FUNCTION } from '../helpers';
import type { ObjectFormat } from '../object-format';
import { PartialBy } from '../utils/types';
type DialogRequestIdentifier = 'null' | 'init' | 'clone' | 'credential' | 'issueish' | 'commit' | 'create' | 'publish';
export interface AbstractDialogRequest {
    identifier: DialogRequestIdentifier;
    isProgressing: boolean;
    params: Record<string, unknown>;
    accept(...args: unknown[]): void | Promise<void>;
    cancel(): void;
    signal: AbortSignal;
}
export declare class DialogRequest<TParams extends unknown[] = [string]> implements AbstractDialogRequest {
    #private;
    identifier: DialogRequestIdentifier;
    params: Record<string, unknown>;
    static copy(other: AbstractDialogRequest): DialogRequest<[string]>;
    isProgressing: boolean;
    accept: (...args: TParams) => void | Promise<void>;
    cancel: () => void | Promise<void>;
    constructor(identifier: DialogRequestIdentifier, params?: Record<string, unknown>);
    get signal(): AbortSignal;
    onAccept(callback: (...args: TParams) => void | Promise<void>): void;
    onCancel(callback: () => void): void;
    onProgressingAccept(callback: (...args: TParams) => void | Promise<void>): void;
    getParams(): Record<string, unknown>;
}
interface DialogsControllerProps {
    loginModel: GithubLoginModel;
    request: AbstractDialogRequest;
}
export default function DialogsController(props: DialogsControllerProps): import("solid-js").JSX.Element;
export type CreateDialogParams = {
    ownerID: string;
    name: string;
    visibility: string;
    localPath: string;
    protocol: string;
    sourceRemoteName: string;
};
export type PublishDialogParams = {
    ownerID: string;
    name: string;
    visibility: string;
    protocol: string;
    sourceRemoteName: string;
};
export declare const DialogRequests: {
    null: {
        identifier: "null";
        isProgressing: false;
        params: {};
        accept: typeof EMPTY_FUNCTION;
        cancel: typeof EMPTY_FUNCTION;
        signal: AbortSignal;
    };
    init({ dirPath, defaultObjectFormat }: {
        dirPath: string;
        /** The hash algorithm to preselect. */
        defaultObjectFormat?: ObjectFormat;
    }): DialogRequest<[string, ObjectFormat]>;
    clone(opts: Record<string, unknown>): DialogRequest<[string, string]>;
    credential(opts: PartialBy<CredentialQuery, "includeUsername" | "includeRemember" | "prompt">): DialogRequest<[CredentialAnswer]>;
    issueish(): DialogRequest<[string]>;
    commit(): DialogRequest<[string]>;
    create(): DialogRequest<[CreateDialogParams]>;
    publish({ localDir }: {
        localDir: string;
    }): DialogRequest<[PublishDialogParams]>;
};
export {};
