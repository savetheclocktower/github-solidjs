import Author, { NULL_AUTHOR } from '../../lib/models/author';

describe('Author', () => {
  it('distinguishes authors with a GitHub handle', () => {
    const a0 = new Author('foo@bar.com', 'Eh', 'handle');
    expect(a0.hasLogin()).toBe(true);
  });

  it('matches users by email address', () => {
    const a0 = new Author('same@same.com', 'Zero');
    const a1 = new Author('same@same.com', 'One');
    const a2 = new Author('same@same.com', 'Two', 'two');
    const a3 = new Author('different@same.com', 'Three');

    expect(a0.isEqual(a1)).toBe(true);
    expect(a1.isEqual(a0)).toBe(true);
    expect(a0.isEqual(a2)).toBe(true);
    expect(a0.isEqual(a3)).toBe(false);
  });

  it('creates the correct avatar URLs', () => {
    const a0 = new Author('same@same.com', 'Zero');
    const a1 = new Author('0000000+testing@users.noreply.github.com', 'One');
    const a2 = new Author('', 'Blank Email');
    const a3 = new Author(null, 'Null Email');

    expect(a0.getAvatarUrl()).toBe(
      'https://avatars.githubusercontent.com/u/e?email=same%40same.com&s=32'
    );
    expect(a1.getAvatarUrl()).toBe(
      'https://avatars.githubusercontent.com/u/0000000?s=32'
    );
    expect(a2.getAvatarUrl()).toBe('');
    expect(a3.getAvatarUrl()).toBe('');
    expect(NULL_AUTHOR.getAvatarUrl()).toBe('');
  });

  it('returns name and email as a string', () => {
    const a0 = new Author('same@same.com', 'Zero');
    expect(a0.toString()).toBe('Zero <same@same.com>');
  });

  it('returns name, email, and login as a string', function () {
    const a0 = new Author('same@same.com', 'Zero', 'handle');
    expect(a0.toString()).toBe('Zero <same@same.com> @handle');
  });

  it('compares names by alphabetical order', function () {
    const a0 = new Author('same@same.com', 'Zero');
    const a1 = new Author('same@same.com', 'One');
    const a2 = new Author('same@same.com', 'Two', 'two');

    expect(Author.compare(a0, a0)).toBe(0);
    expect(Author.compare(a0, a1)).toBe(1);
    expect(Author.compare(a1, a2)).toBe(-1);
    expect(Author.compare(a0, NULL_AUTHOR)).toBe(1);
  });

  it('returns null author as a string', () => {
    expect(NULL_AUTHOR.toString()).toBe('null author');
  });

  it('assumes 2 null authors are equal', () => {
    expect(NULL_AUTHOR.isEqual(NULL_AUTHOR)).toBe(true);
  });

  it('assumes nullAuthors are never present', () => {
    expect(NULL_AUTHOR.isPresent()).toBe(false);
  });

  it('assumes nullAuthors are never new', () => {
    expect(NULL_AUTHOR.isNew()).toBe(false);
  });

  it("assumes nullAuthors don't have logins", () => {
    expect(NULL_AUTHOR.hasLogin()).toBe(false);
    expect(NULL_AUTHOR.getLogin()).toBe(null);
  });

  it("assumes nullAuthors don't use a no reply email", () => {
    expect(NULL_AUTHOR.isNoReply()).toBe(false);
  });
});
