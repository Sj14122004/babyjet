const MAX_FILE_BYTES = 3 * 1024 * 1024;

/** Trusts the file's own first bytes, never the name or type the browser claims. SVG is left out because it can carry scripts. */
function sniff(b) {
  if (b.length < 12) return null;
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  if (/^GIF8[79]a$/.test(b.toString('latin1', 0, 6))) return 'image/gif';
  if (b.toString('latin1', 0, 5) === '%PDF-') return 'application/pdf';
  return null;
}

const safeName = (v, fallback) => (typeof v === 'string' ? v.replace(/[^\p{L}\p{N} ._()-]/gu, '').trim().slice(0, 100) : '') || fallback;

/** Decodes { name, base64 } and returns the file, or { error } in words a person can act on. */
function readFile(input, kind) {
  const want = kind === 'pdf' ? 'a PDF file' : 'a JPG, PNG, WebP or GIF picture';
  if (!input || typeof input.base64 !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(input.base64)) return { error: `Choose ${want}.` };
  const bytes = Buffer.from(input.base64, 'base64');
  if (bytes.length > MAX_FILE_BYTES) return { error: 'The file is larger than 3 MB. Choose a smaller one.' };
  const mime = sniff(bytes);
  if (!mime || (kind === 'pdf') !== (mime === 'application/pdf')) return { error: `That file type is not supported. Choose ${want}.` };
  return { file: { bytes, mime, size: bytes.length, name: safeName(input.name, kind === 'pdf' ? 'cv.pdf' : 'picture') } };
}

module.exports = { readFile };
