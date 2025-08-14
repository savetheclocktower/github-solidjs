import { createGraphQLClient, gql } from "@solid-primitives/graphql";

const CLIENTS_FOR_ENDPOINTS = new Map();

export function clientForEndpoint (endpoint) {
  let client = CLIENTS_FOR_ENDPOINTS.get(endpoint);
  if (!client) {
    client = createGraphQLClient(endpoint.getGraphQLRoot());
    CLIENTS_FOR_ENDPOINTS.set(endpoint);
  }
  return client;
}
