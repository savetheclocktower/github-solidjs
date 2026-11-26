export declare const BIN_SCRIPTS: {
    getCredentialHelperJs: string;
    getCredentialHelperSh: string;
    getAskPassJs: string;
    getAskPassSh: string;
    getSshWrapperSh: string;
    getGpgWrapperSh: string;
};
export default class GitTempDir {
    root?: string;
    created: boolean;
    constructor();
    ensure(): Promise<void>;
    getRootPath(): string | undefined;
    getScriptPath(filename: string): string;
    getSocketOptions(): {
        port: number;
        host: string;
        path?: undefined;
    } | {
        path: string;
        port?: undefined;
        host?: undefined;
    };
    dispose(): Promise<void>;
    getCredentialHelperJs(): string;
    getCredentialHelperSh(): string;
    getAskPassJs(): string;
    getAskPassSh(): string;
    getSshWrapperSh(): string;
    getGpgWrapperSh(): string;
}
