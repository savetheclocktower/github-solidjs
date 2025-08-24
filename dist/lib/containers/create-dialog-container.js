'use strict';

var lib_views_observeModel = require('../views/observe-model.js');
var lib_models_endpoint = require('../models/endpoint.js');
var solid = require('../../solid-z-Hc6QoT.js');
require('../models/model-observer.js');

const DOTCOM = lib_models_endpoint.getEndpoint('github.com');
function CreateDialogContainer(props) {
  const fetchToken = loginModel => {
    return loginModel.getToken(DOTCOM.getLoginAccount());
  };
  const renderWithToken = token => {
    if (!token) return null;
    // const environment = RelayNetworkLayerManager.getEnvironmentForHost(DOTCOM, token);
    // const query = graphql`
    //   query createDialogContainerQuery(
    //     $organizationCount: Int!
    //     $organizationCursor: String
    //   ) {
    //     viewer {
    //       ...createDialogController_user @arguments(
    //         organizationCount: $organizationCount
    //         organizationCursor: $organizationCursor
    //       )
    //     }
    //   }
    // `;
    // const variables = {
    //   organizationCount: 50, // TEMP PAGE_SIZE
    //   organizationCursor: null,
    //
    //   // Force QueryRenderer to re-render when dialog request state changes.
    //   error: props.error,
    //   inProgress: props.inProgress
    // };
    // TODO: GraphQL stuff.
    return null;
  };
  return solid.createComponent(lib_views_observeModel, {
    get model() {
      return props.loginModel;
    },
    fetchData: fetchToken,
    children: renderWithToken
  });
}

module.exports = CreateDialogContainer;
