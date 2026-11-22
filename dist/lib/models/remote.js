'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var lib_models_endpoint = require('./endpoint.js');

function githubInfoFromRemote(remoteUrl) {
  if (!remoteUrl) {
    return {
      isGithubRepo: false,
      protocol: null,
      domain: null,
      owner: null,
      repo: null
    };
  }
  //             proto         login   domain           owner    repo
  const regex = /(?:(.+):\/\/)?(?:.+@)?(github\.com)[:/]\/?([^/]+)\/(.+)/;
  const match = remoteUrl.match(regex);
  if (match) {
    return {
      isGithubRepo: true,
      protocol: match[1] || 'ssh',
      domain: match[2],
      owner: match[3],
      repo: match[4].replace(/\.git$/, '')
    };
  } else {
    return {
      isGithubRepo: false,
      protocol: null,
      domain: null,
      owner: null,
      repo: null
    };
  }
}
class Remote {
  constructor(name, url) {
    this.name = name;
    this.url = url;
    let {
      isGithubRepo,
      domain,
      protocol,
      owner,
      repo
    } = githubInfoFromRemote(url);
    this.githubRepo = isGithubRepo;
    this.domain = domain;
    this.protocol = protocol;
    this.owner = owner;
    this.repo = repo;
  }
  getSlug() {
    if (this.owner === null || this.repo === null) return null;
    return `${this.owner}/${this.repo}`;
  }
  getEndpoint() {
    return this.domain === null ? null : lib_models_endpoint.getEndpoint(this.domain);
  }
  getEndpointOrDotcom() {
    return this.getEndpoint() ?? lib_models_endpoint.DOTCOM;
  }
  isPresent() {
    return true;
  }
  getName() {
    return this.name;
  }
  getNameOr(_fallback) {
    return this.getName();
  }
  getUrl() {
    return this.url;
  }
  isGithubRepo() {
    return this.githubRepo;
  }
  getProtocol() {
    return this.protocol;
  }
  getDomain() {
    return this.domain;
  }
  getOwner() {
    return this.owner;
  }
  getRepo() {
    return this.repo;
  }
}
const NULL_REMOTE = Object.freeze({
  getName() {
    return '';
  },
  getUrl() {
    return '';
  },
  isGithubRepo() {
    return false;
  },
  getDomain() {
    return null;
  },
  getProtocol() {
    return null;
  },
  getOwner() {
    return null;
  },
  getRepo() {
    return null;
  },
  getNameOr(fallback) {
    return fallback;
  },
  getSlug() {
    return null;
  },
  getEndpoint() {
    return null;
  },
  getEndpointOrDotcom() {
    return lib_models_endpoint.DOTCOM;
  },
  isPresent() {
    return false;
  }
});

exports.NULL_REMOTE = NULL_REMOTE;
exports.default = Remote;
