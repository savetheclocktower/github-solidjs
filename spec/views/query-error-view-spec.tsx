import { QueryError, useReportQueryError } from '../../lib/views/query-error-view';
import { assert, calledWith } from '../helpers';
import { renderWithPulsar } from '../render';

describe('useReportQueryError', () => {
  let report: ReturnType<typeof useReportQueryError>;
  let addError: jasmine.Spy;

  beforeEach(() => {
    addError = spyOn(atom.notifications, 'addError');
    renderWithPulsar(() => {
      report = useReportQueryError();
      return null;
    });
  });

  // Formerly RootController's `reportRelayError` specs. Port changes: the
  // wording differs slightly, and an HTTP error's detail is its status and
  // message (urql doesn't keep the response body).

  it('reports being offline', () => {
    report('friendly message', new QueryError('x', { networkError: new Error('cat tripped over the cable') }));
    assert.isTrue(
      calledWith(addError, 'friendly message', {
        dismissable: true,
        icon: 'alignment-unalign',
        description: 'It looks like you’re offline right now.'
      })
    );
  });

  it('reports an HTTP error from the API', () => {
    report(
      'friendly message',
      new QueryError('x', { networkError: new Error('GitHub is down'), status: 502 })
    );
    assert.isTrue(
      calledWith(addError, 'friendly message', {
        dismissable: true,
        description: 'The GitHub API reported an error.',
        detail: '502 GitHub is down'
      })
    );
  });

  it('reports GraphQL errors', () => {
    report(
      'friendly message',
      new QueryError("Your query wasn't good enough", {
        graphQLErrors: [{ message: 'First of all' }, { message: 'and another thing' }] as never
      })
    );
    assert.isTrue(
      calledWith(addError, 'friendly message', {
        dismissable: true,
        detail: 'First of all\nand another thing'
      })
    );
  });

  it('falls back to the stack trace of any other error', () => {
    let error = new Error('idk');
    report('friendly message', error);
    assert.isTrue(calledWith(addError, 'friendly message', { dismissable: true, detail: error.stack }));
  });
});
