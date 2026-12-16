const MEDIA_PATH = /^\/media\/[a-f0-9]{24}$/i;

const isWebUrl = (v) => {
  try {
    const u = new URL(v);
    return (u.protocol === 'https:' || u.protocol === 'http:') && !u.username && u.hostname.includes('.');
  } catch {
    return false;
  }
};

/** Returns the platform and id of a YouTube or Vimeo link, or null. Nothing else may be embedded. */
function parseVideo(v) {
  const yt = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/.exec(v);
  if (yt) return { site: 'youtube', id: yt[1] };
  const vm = /^https:\/\/(?:www\.)?vimeo\.com\/(\d{6,12})(?:[?#/].*)?$/.exec(v);
  return vm ? { site: 'vimeo', id: vm[1] } : null;
}

const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

class InvalidContent extends Error {}
const fail = (message) => { throw new InvalidContent(message); };

const TEXT_CHECKS = {
  link: [(v) => /^\/(?!\/)[^\s\\]*$/.test(v) || isWebUrl(v), 'must be a web address starting with https://, or a page such as /contact'],
  url: [isWebUrl, 'must be a web address starting with https://'],
  email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'must be a valid email address'],
  phone: [(v) => /^\+?[\d\s()-]{7,20}$/.test(v), 'must be a valid phone number'],
  image: [(v) => MEDIA_PATH.test(v) || (isWebUrl(v) && v.startsWith('https:')), 'must be an uploaded picture or an https:// address'],
  video: [(v) => parseVideo(v) !== null, 'must be a YouTube or Vimeo link'],
  date: [isDate, 'must be a date like 2026-12-31'],
};
const DEFAULT_MAX = { link: 500, url: 500, email: 200, phone: 20, image: 500, video: 300, date: 10, select: 60 };

function cleanField(f, value) {
  if (f.type === 'bool') return value === true;
  if (f.type === 'number') {
    if (value === undefined || value === null || value === '') return f.required ? fail(`${f.label} is required.`) : null;
    const n = Number(value);
    if (!Number.isFinite(n) || (f.min !== undefined && n < f.min) || (f.maxValue !== undefined && n > f.maxValue))
      fail(`${f.label} must be a number${f.min !== undefined ? ` from ${f.min} to ${f.maxValue}` : ''}.`);
    return n;
  }
  if (f.type === 'list') {
    if (value === undefined || value === null) return [];
    if (!Array.isArray(value)) fail(`${f.label} must be a list.`);
    if (value.length > f.max) fail(`${f.label} can have at most ${f.max} entries.`);
    return value.map((entry, i) => {
      try {
        return cleanContent(f.fields, entry);
      } catch (err) {
        if (err instanceof InvalidContent) fail(`${f.label}, ${f.itemLabel} ${i + 1}: ${err.message}`);
        throw err;
      }
    });
  }
  if (value !== undefined && value !== null && typeof value !== 'string') fail(`${f.label} must be text.`);
  // Control characters have no place in page text; line breaks and tabs stay.
  // eslint-disable-next-line no-control-regex
  const text = (value ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim();
  if (!text) return f.required ? fail(`${f.label} is required.`) : '';
  const max = f.max ?? DEFAULT_MAX[f.type];
  if (text.length > max) fail(`${f.label} can have at most ${max} characters.`);
  if (f.type === 'select' && !f.options.some((o) => o.value === text)) fail(`${f.label}: choose one of the options.`);
  const check = TEXT_CHECKS[f.type];
  if (check && !check[0](text)) fail(`${f.label} ${check[1]}.`);
  return text;
}

/** Keeps only known fields and throws InvalidContent with a readable message when one is wrong. */
function cleanContent(fields, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('Send the content as fields.');
  return Object.fromEntries(fields.map((f) => [f.key, cleanField(f, input[f.key])]));
}

const slugify = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';

module.exports = { cleanContent, InvalidContent, slugify, parseVideo, isDate, MEDIA_PATH };
