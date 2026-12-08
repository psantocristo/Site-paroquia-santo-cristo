import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAlbumPath, isAlbumId, readAlbumAddress } from '../src/lib/albumLinks.ts';

test('each album without a friendly address has its own permanent URL', () => {
  const crisma = '6f71741d-2410-4734-b873-a1517937b975';
  const padroeiro = '2899c246-30af-4449-9cb3-c398bb455094';
  assert.equal(getAlbumPath({ id: crisma, slug: null }), `/album/${crisma}`);
  assert.equal(getAlbumPath({ id: padroeiro, slug: ' ' }), `/album/${padroeiro}`);
  assert.equal(readAlbumAddress(getAlbumPath({ id: crisma })), crisma);
  assert.equal(isAlbumId(padroeiro), true);
});

test('existing friendly addresses and previously shared links still resolve', () => {
  const slug = 'Crisma São Miguel';
  const encoded = encodeURIComponent(slug);
  assert.equal(getAlbumPath({ id: 'unused', slug }), `/album/${encoded}`);
  assert.equal(readAlbumAddress(`/albuns/${encoded}/`), slug);
  assert.equal(readAlbumAddress('/albuns', `#album/${encoded}`), slug);
  assert.equal(readAlbumAddress('/album/novo', '#album/antigo'), 'novo');
  assert.equal(isAlbumId(slug), false);
});

test('the gallery, missing addresses and invalid encodings do not select an album', () => {
  assert.equal(readAlbumAddress('/album'), null);
  assert.equal(readAlbumAddress('/albuns'), null);
  assert.equal(readAlbumAddress('/album/%AA'), null);
  assert.equal(readAlbumAddress('/album/one/two'), null);
});
