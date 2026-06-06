import { Endpoint } from './models/endpoint';
import { Token } from './models/github-login-model';
type OperationPattern = {
    name: string;
    text?: string;
    variables: Record<string, unknown>;
    trace?: unknown;
};
type QueryResponse = unknown;
export declare function expectRelayQuery(operationPattern: OperationPattern, response: QueryResponse): {
    promise: Promise<unknown>;
    resolve: any;
    reject: undefined;
    disable: () => boolean;
};
export declare function clearRelayExpectations(): void;
export default class RelayNetworkLayerManager {
    static getEnvironmentForHost(endpoint: Endpoint, token: Token): any;
    static getFetchQuery(endpoint: Endpoint, token: Token): any;
}
export {};
