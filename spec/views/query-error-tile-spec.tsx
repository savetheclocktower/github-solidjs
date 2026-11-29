import { GraphQLError } from 'graphql';

import QueryErrorTile from '../../lib/views/query-error-tile';
import { QueryError } from '../../lib/views/query-error-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: errors are the port's `QueryError`s (GraphQL errors, an HTTP
// status with its network error, or offline) instead of Relay's error shape.

describe('QueryErrorTile', () => {
  let consoleError: jasmine.Spy;

  beforeEach(() => {
    consoleError = spyOn(console, 'error');
  });

  let messages = (error: unknown) =>
    Array.from(renderWithPulsar(() => <QueryErrorTile error={error as never} />).container.querySelectorAll('.github-QueryErrorTile-message'));
  let iconOf = (el: Element) => el.querySelector('.icon')!.className.match(/icon-(\S+)/)![1];

  it('logs the full error information to the console', () => {
    let e = new Error('wat');
    messages(e);
    assert.strictEqual(typeof consoleError.mostRecentCall.args[0], 'string');
    assert.strictEqual(consoleError.mostRecentCall.args[1], e);
  });

  it('displays each GraphQL error', () => {
    let e = new QueryError('wat', { graphQLErrors: [new GraphQLError('okay first of all'), new GraphQLError('and another thing')] });
    let found = messages(e);
    assert.lengthOf(found, 2);
    assert.strictEqual(iconOf(found[0]), 'alert');
    assert.match(found[0].textContent!, /okay first of all/);
    assert.strictEqual(iconOf(found[1]), 'alert');
    assert.match(found[1].textContent!, /and another thing/);
  });

  it('displays the text of a failed HTTP response', () => {
    let e = new QueryError('500', { status: 500, networkError: new Error('The server is on fire') });
    let [message] = messages(e);
    assert.strictEqual(iconOf(message), 'alert');
    assert.match(message.textContent!, /The server is on fire$/);
  });

  it('displays an offline message', () => {
    let e = new QueryError('offline', { networkError: new Error('cat pulled out the ethernet cable') });
    let [message] = messages(e);
    assert.strictEqual(iconOf(message), 'alignment-unalign');
    assert.match(message.textContent!, /Offline/);
  });

  it('falls back to displaying the raw error message', () => {
    let [message] = messages(new TypeError('oh no'));
    assert.strictEqual(iconOf(message), 'alert');
    assert.match(message.textContent!, /TypeError: oh no/);
  });
});
