import { Emitter } from 'event-kit';
import * as net from 'net';
import GitTempDir from './git-temp-dir';
export default class GitPromptServer {
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    address?: net.AddressInfo | string | null;
    gitTempDir: GitTempDir;
    promptForInput?: (query: string) => Promise<unknown>;
    server?: net.Server;
    constructor(gitTempDir: GitTempDir);
    start(promptForInput: GitPromptServer['promptForInput']): Promise<void>;
    getAddress(): string;
    startListening(socketOptions: net.ListenOptions): Promise<net.Server>;
    handleData(connection: net.Socket, data: string): Promise<void>;
    onDidCancel(cb: (event: {
        handlerPid: number;
    }) => unknown): import("event-kit").Disposable;
    terminate(): Promise<void>;
}
