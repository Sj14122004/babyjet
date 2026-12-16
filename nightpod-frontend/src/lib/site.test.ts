import { describe, expect, it } from 'vitest';
import { contactSchema } from '@/schemas/site';
import { parseRichText } from './richText';
import { videoEmbedUrl } from './video';

describe('parseRichText', () => {
  it('reads headings, bullets and paragraphs', () => {
    expect(parseRichText('Hello\nthere\n\nNew\n## Title\n- one\n- two\nAfter')).toEqual([
      { type: 'text', text: 'Hello\nthere' },
      { type: 'text', text: 'New' },
      { type: 'heading', text: 'Title' },
      { type: 'list', items: ['one', 'two'] },
      { type: 'text', text: 'After' },
    ]);
    expect(parseRichText('')).toEqual([]);
  });
});

describe('videoEmbedUrl', () => {
  it('accepts YouTube and Vimeo only', () => {
    expect(videoEmbedUrl('https://youtu.be/dQw4w9WgXcQ?t=4')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
    expect(videoEmbedUrl('https://vimeo.com/123456789')).toBe('https://player.vimeo.com/video/123456789?dnt=1');
    expect(videoEmbedUrl('https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(videoEmbedUrl('javascript:alert(1)')).toBeNull();
  });
});

describe('contactSchema', () => {
  const ok = { name: 'Asha Rao', email: 'asha@example.com', phone: '', topic: 'General question', message: 'Hello, a question.' };
  it('accepts a complete message and refuses wrong values', () => {
    expect(contactSchema.safeParse(ok).success).toBe(true);
    for (const wrong of [{ name: '' }, { email: 'x' }, { phone: 'abc' }, { topic: '' }, { message: 'short' }]) expect(contactSchema.safeParse({ ...ok, ...wrong }).success).toBe(false);
  });
});
