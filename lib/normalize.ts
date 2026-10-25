const ACCENT_MAP: Record<string, string> = {
  à: 'a', á: 'a', â: 'a', ä: 'a', ã: 'a', å: 'a', ç: 'c',
  è: 'e', é: 'e', ê: 'e', ë: 'e', ì: 'i', í: 'i', î: 'i', ï: 'i',
  ñ: 'n', ò: 'o', ó: 'o', ô: 'o', ö: 'o', õ: 'o', ø: 'o',
  ù: 'u', ú: 'u', û: 'u', ü: 'u', ý: 'y', ÿ: 'y',
  À: 'A', Á: 'A', Â: 'A', Ä: 'A', Ã: 'A', Å: 'A', Ç: 'C',
  È: 'E', É: 'E', Ê: 'E', Ë: 'E', Ì: 'I', Í: 'I', Î: 'I', Ï: 'I',
  Ñ: 'N', Ò: 'O', Ó: 'O', Ô: 'O', Ö: 'O', Õ: 'O', Ø: 'O',
  Ù: 'U', Ú: 'U', Û: 'U', Ü: 'U', Ý: 'Y', Ÿ: 'Y',
};

export function stripAccents(input: string): string {
  return input.replace(/[^\u0000-\u007F]/g, (ch) => ACCENT_MAP[ch] ?? ch);
}

export function normalizeSpaces(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

export function normalizeForQuery(input: string): string {
  return normalizeSpaces(stripAccents(input));
}

export function normalizeForPlatform(input: string, keepAccents: boolean): string {
  const base = keepAccents ? normalizeSpaces(input) : normalizeForQuery(input);
  return base.replace(/\s+/g, ' ');
}

export function exactMatchWrap(title: string): string {
  const clean = normalizeSpaces(title).replace(/"/g, '');
  return `"${clean}"`;
}

export function applyExclusions(title: string, exclusions: string[]): string {
  const active = exclusions.filter(Boolean);
  if (active.length === 0) return title;
  return `${title} ${active.map((t) => `-${stripAccents(t).trim()}`).join(' ')}`;
}

export const DEFAULT_EXCLUSIONS = ['stage', 'alternance'];
