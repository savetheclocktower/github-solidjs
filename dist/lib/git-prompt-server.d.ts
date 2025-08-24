import { Emitter } from 'event-kit';
export default class GitPromptServer {
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    address: null;
    constructor(gitTempDir: any);
    start(promptForInput: any): Promise<void>;
    getAddress(): string;
    startListening(socketOptions: any): Promise<unknown>;
    handleData(connection: any, data: any): Promise<void>;
    onDidCancel(cb: (event: {
        handlerPid: number;
    }) => unknown): import("event-kit").Disposable;
    terminate(): Promise<void>;
}
