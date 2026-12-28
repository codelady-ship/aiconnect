// The search index of the RAG chatbot skill reads the Azerbaijani "ə" as "e", the letter people type for it. NFKD
// splits no accent from "ə", so without this "sebet" missed the page that writes "səbət" (cart).

import assert from 'node:assert/strict';
import test from 'node:test';
import { buildIndex, searchIndex } from './siteIndex.mjs';

// Whether a search for `query` finds a page that holds only `text`.
function finds(text, query) {
  const index = buildIndex([{ url: '/page', title: '', text }], '2026-01-01T00:00:00.000Z');
  return searchIndex(index, query).length === 1;
}

test('an Azerbaijani word finds its page typed with "ə" or with "e", in small letters and in capitals', () => {
  for (const [written, typed] of [['Səbət', 'sebet'], ['Qiymətlər', 'qiymetler'], ['ƏLAQƏ', 'elaqe']]) {
    for (const query of [written, written.toLowerCase(), typed]) {
      assert.ok(finds(`${written} 2026`, query), `the page says ${written}, the visitor asks ${query}`);
    }
  }
});

test('two different Azerbaijani words stay apart', () => {
  assert.ok(!finds('Səbət boşdur', 'qiymet'));
});
