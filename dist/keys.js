'use strict';

var index = require('./index7.js');
var solid = require('./solid.js');

const GithubClientContext = solid.createContext(makeClientWithToken(null));
function makeClientWithToken(token) {
  let defaults = token ? {
    headers: {
      authorization: `token ${token}`
    }
  } : {};
  return index.graphql2.defaults(defaults);
}
function GithubClientProvider(props) {
  let [client, setClient] = solid.createSignal(makeClientWithToken(null));
  solid.createEffect(() => {
    setClient(() => makeClientWithToken(props.token));
  });
  return solid.createComponent(GithubClientContext.Provider, {
    get value() {
      return client();
    },
    get children() {
      return props.children;
    }
  });
}
function useGithubClient() {
  const client = solid.useContext(GithubClientContext);
  return client;
}

const KEYS = {
  issueishSearchContainer: query => ['issueish', 'search', 'container', query],
  remoteContainer: (owner, name) => ['remote', 'container', owner, name],
  reviewsContainerQuery: (owner, repo, number) => ['reviews', 'container', owner, repo, number],
  githubTabHeaderContainerQuery: ['github', 'tab-header', 'container'],
  checkSuites: issueish => ['issueish', issueish.number, 'check-suites'],
  checkRuns: issueish => ['issueish', issueish.number, 'check-runs']
};

exports.GithubClientProvider = GithubClientProvider;
exports.KEYS = KEYS;
exports.useGithubClient = useGithubClient;
