const albumIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const isAlbumId = (value: string) => albumIdPattern.test(value);

export function getAlbumPath(album: { id: string; slug?: string | null }) {
  return `/album/${encodeURIComponent(album.slug?.trim() || album.id)}`;
}

export function readAlbumAddress(pathname: string, hash = '') {
  const segment = /^\/(?:album|albuns)\/([^/]+)\/?$/i.exec(pathname)?.[1]
    ?? (/^#album\/([^/]+)\/?$/.exec(hash)?.[1]);
  if (!segment) return null;
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}
