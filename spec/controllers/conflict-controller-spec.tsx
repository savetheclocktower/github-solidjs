import { Decoration, TextEditor } from 'atom';

import ConflictController from '../../lib/controllers/conflict-controller';
import Conflict from '../../lib/models/conflicts/conflict';
import { OURS, Source, THEIRS } from '../../lib/models/conflicts/source';

import { assert, getFixturePath } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: decorations are read from the editor instead of from the
// rendered `Decoration` elements.

describe('ConflictController', () => {
  let editor: TextEditor;

  async function useFixture(fixtureName: string, conflictIndex: number, { resolution }: { resolution?: Source } = {}) {
    jasmine.useRealClock();
    editor = (await atom.workspace.open(getFixturePath('conflict-marker-examples', fixtureName))) as TextEditor;
    let conflict = Conflict.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[conflictIndex];
    if (resolution) conflict.resolveAs(resolution);
    renderWithPulsar(() => <ConflictController editor={editor} conflict={conflict} />);
  }

  type Query = { type: 'line' | 'block'; class?: string; position?: 'before' | 'after' };
  let matching = (query: Query) =>
    editor.getDecorations().filter((d: Decoration) => {
      let props = d.getProperties() as { type: string; class?: string; position?: string };
      if (props.type !== query.type) return false;
      if (query.class && !(props.class ?? '').split(' ').includes(query.class)) return false;
      if (query.position && (props.position ?? 'before') !== query.position) return false;
      return true;
    });
  let text = (d: Decoration) => editor.getTextInBufferRange(d.getMarker().getBufferRange());
  let point = (d: Decoration) => {
    let range = d.getMarker().getBufferRange();
    assert.isTrue(range.isEmpty());
    return range.start.toArray();
  };

  let ALL_CONFLICT_DECORATIONS: Query[] = [
    { type: 'block', position: 'before' },
    { type: 'line', class: 'github-ConflictOursBanner' },
    { type: 'line', class: 'github-ConflictOurs' },
    { type: 'line', class: 'github-ConflictSeparator' },
    { type: 'line', class: 'github-ConflictTheirs' },
    { type: 'line', class: 'github-ConflictTheirsBanner' },
    { type: 'block', position: 'after' }
  ];

  it('creates a line Decoration for each side and banner of the conflict', async () => {
    await useFixture('triple-2way-diff.txt', 1);

    assert.deepEqual(matching({ type: 'block', position: 'before' }).map(point), [[13, 0]]);
    assert.deepEqual(matching({ type: 'line', class: 'github-ConflictOursBanner' }).map(text), ['<<<<<<< HEAD\n']);
    assert.deepEqual(matching({ type: 'line', class: 'github-ConflictOurs' }).map(text), ['My middle changes\n']);
    assert.deepEqual(matching({ type: 'line', class: 'github-ConflictSeparator' }).map(text), ['=======\n']);
    assert.deepEqual(matching({ type: 'line', class: 'github-ConflictTheirs' }).map(text), ['Your middle changes\n']);
    assert.deepEqual(matching({ type: 'line', class: 'github-ConflictTheirsBanner' }).map(text), ['>>>>>>> other-branch\n']);
    assert.deepEqual(matching({ type: 'block', position: 'after' }).map(point), [[17, 20]]);
  });

  it('creates a line Decoration for resolved conflicts', async () => {
    await useFixture('triple-2way-diff.txt', 1, { resolution: OURS });
    assert.deepEqual(matching({ type: 'line', class: 'github-ResolvedLines' }).map(text), ['My middle changes\n']);
    for (let query of ALL_CONFLICT_DECORATIONS) {
      assert.lengthOf(matching(query), 0, JSON.stringify(query));
    }
  });

  it('creates no decorations for conflicts resolved as empty', async () => {
    await useFixture('triple-2way-diff.txt', 2, { resolution: THEIRS });
    for (let query of [...ALL_CONFLICT_DECORATIONS, { type: 'line', class: 'github-ResolvedLines' } as Query]) {
      assert.lengthOf(matching(query), 0, JSON.stringify(query));
    }
  });
});
