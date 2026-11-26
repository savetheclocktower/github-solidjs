import ResolutionProgress from '../../../lib/models/conflicts/resolution-progress';
import { assert } from '../../helpers';

describe('ResolutionProgress', () => {
  it('reports undefined for any path that has not reported progress yet', () => {
    let progress = new ResolutionProgress();
    assert.isUndefined(progress.getRemaining('path/to/file.txt'));
  });

  it('accepts reports of unresolved conflict counts', () => {
    let progress = new ResolutionProgress();
    progress.reportMarkerCount('path/to/file.txt', 3);

    assert.equal(progress.getRemaining('path/to/file.txt'), 3);
  });

  describe('onDidUpdate', () => {
    let progress: ResolutionProgress, didUpdateSpy: jasmine.Spy;

    beforeEach(() => {
      progress = new ResolutionProgress();
      progress.reportMarkerCount('path/file0.txt', 4);

      didUpdateSpy = jasmine.createSpy('spy');
      progress.onDidUpdate(didUpdateSpy);
    });

    it('triggers an event when the marker count is updated', () => {
      progress.reportMarkerCount('path/file1.txt', 7);
      assert.isTrue(didUpdateSpy.wasCalled);
    });

    it('triggers no events when the marker count is unchanged', () => {
      progress.reportMarkerCount('path/file0.txt', 4);
      assert.isFalse(didUpdateSpy.wasCalled);
    });
  });
});
