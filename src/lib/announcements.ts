import type { ParishAnnouncement } from './supabase';
import type { Tables } from '../integrations/supabase/types';

export function orderAnnouncements<T extends {
  order: (column: string, options: { ascending: boolean; nullsFirst?: boolean }) => T;
}>(query: T): T {
  return query
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false, nullsFirst: false })
    .order('id', { ascending: false });
}

export function normalizeAnnouncement(row: Tables<'parish_announcements'>): ParishAnnouncement {
  return { ...row, type: row.type === 'event' ? 'event' : 'announcement' };
}

export function getAnnouncementPath(announcement: Pick<ParishAnnouncement, 'id' | 'slug'>) {
  return `/aviso/${encodeURIComponent(announcement.slug?.trim() || announcement.id)}`;
}

export function getPublicationDate(announcement: ParishAnnouncement) {
  return announcement.is_published ? announcement.published_at ?? announcement.created_at : null;
}

export function formatAnnouncementDate(
  value?: string | null,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('pt-BR', {
    ...options,
    timeZone: 'America/Sao_Paulo',
  }).format(date);
}

export function generateAnnouncementSlug(title: string) {
  return title.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
