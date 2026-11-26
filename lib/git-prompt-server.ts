import { Emitter } from 'event-kit';
import * as net from 'net';

import GitTempDir from './git-temp-dir';
import { normalizeGitHelperPath } from './helpers';

export interface CredentialQuery {
  prompt: string;
  includeUsername?: boolean;
  includeRemember?: boolean;
  /** PID of the helper process, used to cancel it. */
  pid?: number;
}

export interface CredentialAnswer {
  password: string;
  username?: string;
  remember?: boolean;
}

export type PromptCallback = (
  query: CredentialQuery
) => Promise<CredentialAnswer>;

// `server.address()` returns an object for a TCP server but a plain string
// (the socket path) for a Unix domain socket, and `in` throws on a string.
function isNetAddressInfo(item: unknown): item is net.AddressInfo {
  return typeof item === 'object' && item !== null && 'port' in item;
}

export default class GitPromptServer {
  emitter = new Emitter();
  address?: net.AddressInfo | string | null = null;
  gitTempDir: GitTempDir;
  promptForInput?: PromptCallback;
  server?: net.Server;

  constructor(gitTempDir: GitTempDir) {
    this.gitTempDir = gitTempDir;
  }

  async start(promptForInput: GitPromptServer['promptForInput']) {
    this.promptForInput = promptForInput;

    await this.gitTempDir.ensure();
    this.server = await this.startListening(this.gitTempDir.getSocketOptions());
  }

  getAddress() {
    if (!this.address) {
      throw new Error('Server is not listening');
    } else if (isNetAddressInfo(this.address)) {
      // TCP socket
      return `tcp:${this.address.port}`;
    } else {
      // Unix domain socket
      return `unix:${normalizeGitHelperPath(this.address)}`;
    }
  }

  startListening(socketOptions: net.ListenOptions) {
    return new Promise<net.Server>((resolve) => {
      const server = net.createServer({ allowHalfOpen: true }, (connection) => {
        connection.setEncoding('utf8');

        let payload = '';
        connection.on('data', (data) => (payload += data));
        connection.on('end', () => {
          this.handleData(connection, payload);
        });
      });

      server.listen(socketOptions, () => {
        this.address = server.address();
        resolve(server);
      });
    });
  }

  async handleData(connection: net.Socket, data: string) {
    let query: CredentialQuery | undefined;
    try {
      query = JSON.parse(data) as CredentialQuery;
      const answer = await this.promptForInput?.(query);
      await new Promise<void>((resolve) => {
        connection.end(JSON.stringify(answer), 'utf8', resolve);
      });
    } catch (e) {
      this.emitter.emit(
        'did-cancel',
        query?.pid ? { handlerPid: query.pid } : undefined
      );
    }
  }

  onDidCancel(cb: (event: { handlerPid: number }) => unknown) {
    return this.emitter.on('did-cancel', cb);
  }

  async terminate() {
    await new Promise((resolve) => this.server?.close(resolve));
    this.emitter.dispose();
  }
}
