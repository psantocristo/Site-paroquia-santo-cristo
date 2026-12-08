import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  formatAnnouncementDate, generateAnnouncementSlug, getAnnouncementPath,
  getPublicationDate, orderAnnouncements,
} from '../src/lib/announcements.ts';

test('ordena pela primeira publicação e desempata de modo estável antes do limite', () => {
  const calls = [];
  const query = {
    order(column, options) { calls.push([column, options]); return this; },
    limit(value) { calls.push(['limit', value]); return this; },
  };
  orderAnnouncements(query).limit(3);
  assert.deepEqual(calls, [
    ['published_at', { ascending: false, nullsFirst: false }],
    ['created_at', { ascending: false, nullsFirst: false }],
    ['id', { ascending: false }],
    ['limit', 3],
  ]);
});

test('a data exibida não depende da data do evento nem da edição', () => {
  const published = {
    is_published: true, published_at: '2026-12-07T14:00:00Z',
    created_at: '2026-11-01T14:00:00Z', event_date: '2026-12-24T14:00:00Z',
    updated_at: '2026-12-09T14:00:00Z',
  };
  assert.equal(getPublicationDate(published), published.published_at);
  assert.equal(getPublicationDate({ ...published, published_at: null }), published.created_at);
  assert.equal(getPublicationDate({ ...published, is_published: false }), null);
});

test('formata no horário paroquial, inclusive perto da meia-noite UTC', () => {
  assert.equal(formatAnnouncementDate('2026-12-08T01:30:00Z'), '7 de dezembro de 2026');
  assert.equal(formatAnnouncementDate('inválida'), '');
});

test('normaliza novos endereços e preserva links antigos', () => {
  assert.equal(generateAnnouncementSlug('  Ordenação Episcopal – São Miguel! '), 'ordenacao-episcopal-sao-miguel');
  assert.equal(getAnnouncementPath({ id: 'id', slug: 'São Miguel' }), '/aviso/S%C3%A3o%20Miguel');
  assert.equal(getAnnouncementPath({ id: 'id', slug: null }), '/aviso/id');
});
