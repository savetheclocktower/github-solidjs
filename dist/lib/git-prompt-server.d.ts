export default class GitPromptServer {
    emitter: any;
    address: null;
    constructor(gitTempDir: any);
    start(promptForInput: any): Promise<void>;
    getAddress(): string;
    startListening(socketOptions: any): Promise<unknown>;
    handleData(connection: any, data: any): Promise<void>;
    onDidCancel(cb: (event: {
        handlerPid: number;
    }) => unknown): any;
    terminate(): Promise<void>;
}
