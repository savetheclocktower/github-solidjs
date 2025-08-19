import { getEndpoint, DOTCOM, Endpoint } from './endpoint';

type GithubInfo = {
  isGithubRepo: boolean;
  protocol: string | null;
  domain: string | null;
  owner: string | null;
  repo: string | null;
};

export interface AbstractRemote {
  getName(): string;
  getUrl(): string;
  isGithubRepo(): boolean;
  getDomain(): string | null;
  getProtocol(): string | null;
  getOwner(): string | null;
  getRepo(): string | null;
  getNameOr(fallback: string): string;
  getSlug(): string | null;
  getEndpoint(): Endpoint | null;
  getEndpointOrDotcom(): Endpoint;
  isPresent(): boolean;
}

function githubInfoFromRemote(remoteUrl: string): GithubInfo {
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


export default class Remote implements AbstractRemote {
  name: string;
  url: string;

  githubRepo: boolean;
  domain: string | null;
  protocol: string | null;
  owner: string | null;
  repo: string | null;

  constructor(name: string, url: string) {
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

  getEndpoint(): Endpoint | null {
    return this.domain === null ? null : getEndpoint(this.domain);
  }

  getEndpointOrDotcom(): Endpoint {
    return this.getEndpoint() ?? DOTCOM;
  }

  isPresent() {
    return true;
  }

  getName() {
    return this.name;
  }

  getNameOr(_fallback: string) {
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

export const NULL_REMOTE = Object.freeze({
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

  getNameOr(fallback: string) {
    return fallback;
  },

  getSlug() {
    return null;
  },

  getEndpoint() {
    return null;
  },

  getEndpointOrDotcom() {
    return DOTCOM;
  },

  isPresent() {
    return false;
  }
}) satisfies AbstractRemote;
