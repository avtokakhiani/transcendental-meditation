import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapterContents } from '../src/lib/books/chapter-contents';
import { bookSnapshotSchema, pageDraftSchema } from '../src/lib/books/publishing';

test('chapter labels follow revision order independently of navigation IDs', () => {
  const chapter = { title: 'Chapter', content: 'Text', contentFormat: 'markdown' };
  const pages = [
    { number: 8, numbering: 'none' },
    { number: 4 },
    { number: 6, numbering: 'custom', customNumber: '02.1' },
    { number: 2, numbering: 'auto' },
  ].map(page => ({ ...pageDraftSchema.parse({ ...chapter, ...page }), number: page.number }));
  const entries = chapterContents(JSON.parse(JSON.stringify(pages)));
  assert.deepEqual(entries.map(e => [e.number, e.label]), [[8, null], [4, '1'], [6, '02.1'], [2, '2']]);
  assert.equal(pageDraftSchema.safeParse({ ...chapter, numbering: 'custom', customNumber: ' ' }).success, false);
});

test('only an explicitly completed book revision enables the ending', () => {
  const book = { title: 'Book', slug: 'book', pageOrder: [8, 4, 6, 2] };
  assert.ok(!bookSnapshotSchema.parse(book).fullyPublished);
  const checked = bookSnapshotSchema.parse({ ...book, fullyPublished: 'on' });
  assert.equal(bookSnapshotSchema.parse(JSON.parse(JSON.stringify(checked))).fullyPublished, true);
});
