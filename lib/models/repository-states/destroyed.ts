import State from './state';

/**
 * The package is being cleaned up or the context is being disposed some other
 * way.
 */
export default class Destroyed extends State {
  async start() {
    console.error('State.Destroyed!', this.repository);
    this.didDestroy();
    this.repository.git.destroy && this.repository.git.destroy();
    this.repository.emitter.dispose();
  }

  hasDirectory () {
    return false;
  }

  isDestroyed() {
    return true;
  }

  async destroy() {
    // No-op to destroy twice
  }
}

State.register(Destroyed);
