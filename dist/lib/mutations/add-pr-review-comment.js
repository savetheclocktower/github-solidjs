'use strict';

var reactRelay = require('react-relay');

const mutation = reactRelay.graphql`
  mutation createRepositoryMutation($input: CreateRepositoryInput!) {
    createRepository(input: $input) {
      repository {
        sshUrl
        url
      }
    }
  }
`;
var addPrReviewComment = (environment, {
  name,
  ownerID,
  visibility
}) => {
  const variables = {
    input: {
      name,
      ownerId: ownerID,
      visibility
    }
  };
  return new Promise((resolve, reject) => {
    reactRelay.commitMutation(environment, {
      mutation,
      variables,
      onCompleted: resolve,
      onError: reject
    });
  });
};

module.exports = addPrReviewComment;
