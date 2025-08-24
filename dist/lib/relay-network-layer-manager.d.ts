export function expectRelayQuery(operationPattern: any, response: any): {
    promise: Promise<any>;
    resolve: undefined;
    reject: undefined;
    disable: () => boolean;
};
export function clearRelayExpectations(): void;
export default class RelayNetworkLayerManager {
    static getEnvironmentForHost(endpoint: any, token: any): any;
    static getFetchQuery(endpoint: any, token: any): any;
}
