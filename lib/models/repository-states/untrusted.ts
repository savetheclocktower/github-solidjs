import State, { UnsafeRisk } from './state';

/**
 * Base class for states in which the package won't run Git in a repository
 * until the user trusts it. Subclasses say why, and how to record the user's
 * trust; trusting the repository loads it again, which checks everything
 * afresh.
 *
 * Not registered: it isn't a state of its own.
 */
export default abstract class Untrusted extends State {
  isUnsafe() {
    return true;
  }

  abstract getUnsafePath(): string;

  abstract getUnsafeRisk(): UnsafeRisk;

  /** Records the user's trust, so that loading again succeeds. */
  protected abstract recordTrust(): Promise<void>;

  async trustRepository() {
    await this.recordTrust();
    await this.transitionTo('Loading');
  }
}
