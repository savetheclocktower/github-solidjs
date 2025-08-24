import { CompositeDisposable } from 'event-kit';

import getRepoPipelineManager from '../../lib/get-repo-pipeline-manager';
import OperationStateObserver, {
  FETCH,
  PUSH
} from '../../lib/models/operation-state-observer';
import Repository from '../../lib/models/repository';
import { setUpLocalAndRemoteRepositories } from '../helpers';
import { assert } from '../helpers';

// TODO: Revisit when we can externalize the test runner.
xdescribe('OperationStateObserver', () => {
  let atomEnv: typeof atom,
    repository: Repository,
    observer: OperationStateObserver,
    subs: CompositeDisposable,
    handler: any;

  beforeEach(async () => {
    atomEnv = global.buildAtomEnvironment();

    handler = jasmine.createSpy('spy');

    const { localRepoPath } = await setUpLocalAndRemoteRepositories(
      'multiple-commits'
    );
    repository = new Repository(localRepoPath, null, {
      pipelineManager: getRepoPipelineManager({
        confirm: () => true,
        notifications: atomEnv.notifications,
        workspace: atomEnv.workspace
      })
    });
    await repository.getLoadPromise();

    subs = new CompositeDisposable();
  });

  afterEach(() => {
    observer && observer.dispose();
    subs.dispose();
    // @ts-ignore
    atomEnv.destroy();
  });

  it('triggers an update event when the observed repository completes an operation', async () => {
    observer = new OperationStateObserver(repository, PUSH);
    subs.add(observer.onDidComplete(handler));

    const operation = repository.push('master');
    assert.isFalse(handler.called);
    await operation;
    assert.isTrue(handler.called);
  });

  it('does not trigger an update event when the observed repository is unchanged', async () => {
    observer = new OperationStateObserver(repository, FETCH);
    subs.add(observer.onDidComplete(handler));

    await repository.push('master');
    assert.isFalse(handler.called);
  });

  it('subscribes to multiple events', async () => {
    observer = new OperationStateObserver(repository, FETCH, PUSH);
    subs.add(observer.onDidComplete(handler));

    await repository.push('master');
    assert.strictEqual(handler.callCount, 1);

    await repository.fetch('master');
    assert.strictEqual(handler.callCount, 2);

    await repository.pull('master', { remoteName: 'origin' });
    assert.strictEqual(handler.callCount, 2);
  });
});
