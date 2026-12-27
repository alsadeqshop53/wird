/**
 * Deep links for the super sidebar (#/p/<pageId>) — gives every page a
 * shareable URL and full browser back/forward support inside the app.
 * Only safe, well-formed page ids are ever accepted.
 */

export const SIDEBAR_HASH_PREFIX = '#/p/';

const SIDEBAR_PAGE_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;

export function buildSidebarHash(pageId: string): string {
  return `${SIDEBAR_HASH_PREFIX}${encodeURIComponent(pageId)}`;
}

export function parseSidebarPageHash(hash: string): string | null {
  if (typeof hash !== 'string' || !hash.startsWith(SIDEBAR_HASH_PREFIX)) {
    return null;
  }
  const raw = hash.slice(SIDEBAR_HASH_PREFIX.length);
  try {
    const decoded = decodeURIComponent(raw);
    return SIDEBAR_PAGE_ID_PATTERN.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
}
