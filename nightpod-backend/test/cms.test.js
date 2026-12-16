// Runs against a throwaway local database that is dropped at the end. It never reads .env, so it cannot touch real data.
process.env.JWT_SECRET = 'test-secret';
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { createApp } = require('../src/app');
const User = require('../src/models/User');
const { Item, Media } = require('../src/models/Content');
const { PAGES, KINDS } = require('../src/cms/schema');
const defaults = require('../src/cms/defaults');
const { cleanContent, parseVideo } = require('../src/cms/validate');
const { seedContent } = require('../src/seed-content');
const { PART_SIZE, storeVideo } = require('../src/seed-video');
const { VideoPart } = require('../src/models/Video');

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');
let server;
let base;
const tokens = {};

async function call(method, path, { as, body } = {}) {
  const res = await fetch(`${base}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(as ? { Authorization: `Bearer ${tokens[as]}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const isJson = (res.headers.get('content-type') ?? '').includes('json');
  return { status: res.status, headers: res.headers, body: isJson ? await res.json() : Buffer.from(await res.arrayBuffer()) };
}

test.before(async () => {
  await mongoose.connect(process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017', { dbName: `babyjet_test_${process.pid}`, serverSelectionTimeoutMS: 4000 });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
  for (const role of ['admin', 'editor', 'parent']) {
    await User.create({ name: `Test ${role}`, email: `${role}@example.com`, password: 'secret123', role });
    const res = await call('POST', '/auth/login', { body: { email: `${role}@example.com`, password: 'secret123' } });
    tokens[role] = /token=([^;]+)/.exec(res.headers.get('set-cookie'))[1];
  }
});
test.after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.closeAllConnections();
  server.close();
});

const faq = (question) => ({ question, answer: 'Because.', topic: '' });
const person = (n) => ({ name: 'Asha Rao', email: `person${n}@example.com`, phone: '+91 98765 43210', message: 'Hello, I have a question.' });

test('the starting content fits its own rules', () => {
  assert.deepEqual(Object.keys(defaults.PAGES).sort(), Object.keys(PAGES).sort());
  for (const [key, page] of Object.entries(PAGES)) assert.deepEqual(cleanContent(page.fields, defaults.PAGES[key]), defaults.PAGES[key], key);
  for (const [kind, list] of Object.entries(defaults.ITEMS)) for (const entry of list) cleanContent(KINDS[kind].fields, entry);
});

test('only YouTube and Vimeo links can be embedded', () => {
  assert.deepEqual(parseVideo('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3'), { site: 'youtube', id: 'dQw4w9WgXcQ' });
  assert.deepEqual(parseVideo('https://youtu.be/dQw4w9WgXcQ'), { site: 'youtube', id: 'dQw4w9WgXcQ' });
  assert.deepEqual(parseVideo('https://vimeo.com/123456789'), { site: 'vimeo', id: '123456789' });
  for (const bad of ['https://evil.com/watch?v=dQw4w9WgXcQ', 'javascript:alert(1)', 'https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ']) assert.equal(parseVideo(bad), null);
});

test('seeding fills empty lists once', async () => {
  await seedContent();
  const count = await Item.countDocuments();
  await seedContent();
  assert.equal(await Item.countDocuments(), count);
  assert.equal(count, 12);
});

test('anyone can read the website, articles come without their body', async () => {
  const { status, body, headers } = await call('GET', '/site');
  assert.equal(status, 200);
  assert.match(headers.get('cache-control'), /s-maxage=20/);
  assert.equal(body.data.pages.home.heroTitle, defaults.PAGES.home.heroTitle);
  assert.equal(body.data.items.post.length, 2);
  assert.equal(body.data.items.post[0].body, undefined);
  const full = await call('GET', `/site/posts/${body.data.items.post[0].slug}`);
  assert.ok(full.body.data.body.length > 50);
  assert.equal((await call('GET', '/site/posts/nothing')).status, 404);
});

test('content needs an admin or editor, messages need an admin', async () => {
  for (const [method, path] of [['GET', '/cms'], ['GET', '/cms/pages/home'], ['GET', '/cms/items/faq'], ['GET', '/cms/media']]) {
    assert.equal((await call(method, path)).status, 401, path);
    assert.equal((await call(method, path, { as: 'parent' })).status, 403, path);
    assert.equal((await call(method, path, { as: 'editor' })).status, 200, path);
    assert.equal((await call(method, path, { as: 'admin' })).status, 200, path);
  }
  for (const path of ['/cms/enquiries', '/cms/applications', '/admin/users', '/orders/admin/all']) assert.notEqual((await call('GET', path, { as: 'editor' })).status, 200, path);
  assert.equal((await call('GET', '/cms/enquiries', { as: 'admin' })).status, 200);
  assert.equal((await call('POST', '/cms/items/faq', { as: 'parent', body: { data: faq('No?') } })).status, 403);
});

test('a saved page is live, and wrong values are refused', async () => {
  const { data } = (await call('GET', '/cms/pages/site', { as: 'editor' })).body.data;
  const ok = await call('PUT', '/cms/pages/site', { as: 'editor', body: { data: { ...data, phone: '+91 98765 43210', unknown: 'dropped' } } });
  assert.equal(ok.status, 200);
  const live = (await call('GET', '/site')).body.data.pages.site;
  assert.equal(live.phone, '+91 98765 43210');
  assert.equal(live.unknown, undefined);
  for (const wrong of [{ instagram: 'javascript:alert(1)' }, { announcementLink: '//evil.com' }, { email: 'nope' }, { address: { $gt: '' } }]) {
    const res = await call('PUT', '/cms/pages/site', { as: 'admin', body: { data: { ...data, ...wrong } } });
    assert.equal(res.status, 400, JSON.stringify(wrong));
  }
  assert.equal((await call('GET', '/cms/pages/constructor', { as: 'admin' })).status, 404);
  assert.equal((await call('GET', '/cms/items/toString', { as: 'admin' })).status, 404);
});

test('entries can be drafted, published, moved and deleted', async () => {
  const made = await call('POST', '/cms/items/faq', { as: 'editor', body: { data: faq('Draft?') } });
  assert.equal(made.status, 201);
  const { id } = made.body.data;
  const liveNames = async () => (await call('GET', '/site')).body.data.items.faq.map((x) => x.question);
  assert.ok(!(await liveNames()).includes('Draft?'));
  await call('PUT', `/cms/items/faq/${id}`, { as: 'editor', body: { published: true } });
  assert.equal((await liveNames()).at(-1), 'Draft?');
  await call('POST', `/cms/items/faq/${id}/move`, { as: 'editor', body: { by: -1 } });
  assert.equal((await liveNames()).at(-2), 'Draft?');
  assert.equal((await call('PUT', `/cms/items/post/${id}`, { as: 'editor', body: { published: false } })).status, 404);
  assert.equal((await call('DELETE', `/cms/items/faq/${id}`, { as: 'editor' })).status, 200);
  assert.ok(!(await liveNames()).includes('Draft?'));
});

test('two articles with the same title get different addresses', async () => {
  const body = { data: { title: 'Café news', category: 'Article', summary: 'S', body: 'B', date: '2026-01-01' } };
  const a = await call('POST', '/cms/items/post', { as: 'editor', body });
  const b = await call('POST', '/cms/items/post', { as: 'editor', body });
  assert.equal(a.body.data.slug, 'cafe-news');
  assert.equal(b.body.data.slug, 'cafe-news-2');
});

test('pictures: checked by content, public, protected while in use', async () => {
  const up = await call('POST', '/cms/media', { as: 'editor', body: { name: 'dot.png', base64: PNG.toString('base64') } });
  assert.equal(up.status, 201);
  const { id, url } = up.body.data;
  const file = await call('GET', url);
  assert.equal(file.headers.get('content-type'), 'image/png');
  assert.equal(file.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(file.body, PNG);
  for (const bytes of [Buffer.from('<svg onload="alert(1)"></svg>'), PDF]) assert.equal((await call('POST', '/cms/media', { as: 'editor', body: { name: 'x.png', base64: bytes.toString('base64') } })).status, 400);
  const { data } = (await call('GET', '/cms/pages/home', { as: 'editor' })).body.data;
  await call('PUT', '/cms/pages/home', { as: 'editor', body: { data: { ...data, heroImage: url } } });
  assert.equal((await call('DELETE', `/cms/media/${id}`, { as: 'editor' })).status, 409);
  await call('PUT', '/cms/pages/home', { as: 'editor', body: { data } });
  assert.equal((await call('DELETE', `/cms/media/${id}`, { as: 'editor' })).status, 200);
  assert.equal((await call('GET', url)).status, 404);
});

test('a 3 MB picture is accepted and a larger one is refused', async () => {
  const pad = (n) => Buffer.concat([PNG, Buffer.alloc(n - PNG.length)]).toString('base64');
  const max = 3 * 1024 * 1024;
  assert.equal((await call('POST', '/cms/media', { as: 'editor', body: { base64: pad(max) } })).status, 201);
  assert.equal((await call('POST', '/cms/media', { as: 'editor', body: { base64: pad(max + 1) } })).status, 400);
});

test('contact form: saved for the admin, checked, robots ignored, repeated sending stopped', async () => {
  const topic = 'General question';
  assert.equal((await call('POST', '/site/enquiries', { body: { ...person(1), topic } })).status, 201);
  for (const wrong of [{ name: '' }, { email: 'x' }, { phone: 'abc' }, { message: 'short' }, { topic: 'Other' }, { email: { $ne: 1 } }])
    assert.equal((await call('POST', '/site/enquiries', { body: { ...person(2), topic, ...wrong } })).status, 400, JSON.stringify(wrong));
  assert.equal((await call('POST', '/site/enquiries', { body: { ...person(3), topic, website: 'spam.com' } })).status, 201);
  const list = (await call('GET', '/cms/enquiries', { as: 'admin' })).body.data;
  assert.equal(list.length, 1);
  assert.equal(list[0].subject, topic);
  assert.equal(list[0].from, undefined);
  const { id } = list[0];
  assert.equal((await call('PATCH', `/cms/enquiries/${id}`, { as: 'admin', body: { status: 'done' } })).body.data.status, 'done');
  assert.equal((await call('PATCH', `/cms/enquiries/${id}`, { as: 'admin', body: { status: 'maybe' } })).status, 400);
  assert.equal((await call('PATCH', `/cms/enquiries/${id}`, { as: 'editor', body: { status: 'done' } })).status, 403);
  const codes = [];
  for (let i = 0; i < 6; i += 1) codes.push((await call('POST', '/site/enquiries', { body: { ...person(4), topic } })).status);
  assert.deepEqual(codes, [201, 201, 201, 201, 201, 429]);
});

test('job applications: private CV, closed openings refused', async () => {
  const job = { title: 'Rider', type: 'Part-time', location: 'Pune', summary: 'Deliver.', body: 'Deliver things.' };
  const open = (await call('POST', '/cms/items/job', { as: 'editor', body: { data: job, published: true } })).body.data;
  const closed = (await call('POST', '/cms/items/job', { as: 'editor', body: { data: { ...job, closes: '2020-01-01' }, published: true } })).body.data;
  assert.deepEqual((await call('GET', '/site')).body.data.items.job.map((x) => x.id), [open.id]);

  const resume = { name: 'cv.pdf', base64: PDF.toString('base64') };
  const apply = (more) => call('POST', '/site/applications', { body: { ...person(9), jobId: open.id, resume, ...more } });
  assert.equal((await apply()).status, 201);
  assert.equal((await apply({ jobId: closed.id })).status, 400);
  assert.equal((await apply({ resume: undefined })).status, 400);
  assert.equal((await apply({ resume: { name: 'cv.pdf', base64: PNG.toString('base64') } })).status, 400);
  assert.equal((await apply({ link: 'javascript:alert(1)' })).status, 400);

  const [app] = (await call('GET', '/cms/applications', { as: 'admin' })).body.data;
  assert.equal(app.subject, 'Rider');
  const cv = await Media.findOne({ isPrivate: true });
  assert.equal((await call('GET', `/media/${cv._id}`)).status, 404, 'a CV is never public');
  assert.equal((await call('POST', `/cms/applications/${app.id}/resume-link`, { as: 'editor' })).status, 403);
  const { path } = (await call('POST', `/cms/applications/${app.id}/resume-link`, { as: 'admin' })).body.data;
  assert.deepEqual((await call('GET', path)).body, PDF);
  assert.equal((await call('GET', `/media/cv/${tokens.parent}`)).status, 404);
  assert.equal((await call('GET', '/media/cv/nonsense')).status, 403);
  await call('DELETE', `/cms/applications/${app.id}`, { as: 'admin' });
  assert.equal(await Media.countDocuments({ isPrivate: true }), 0);
});

test('products carry a photo, and only an uploaded one', async () => {
  const product = { name: 'Wipes', description: 'Soft wipes', price: 99, category: 'wipes', stockQuantity: 3 };
  const ok = await call('POST', '/products', { as: 'admin', body: { ...product, image: `/media/${'a'.repeat(24)}` } });
  assert.equal(ok.status, 201, JSON.stringify(ok.body));
  assert.equal((await call('POST', '/products', { as: 'admin', body: { ...product, image: 'https://evil.com/x.png' } })).status, 400);
  assert.equal((await call('POST', '/products', { as: 'editor', body: product })).status, 403);
  assert.equal((await call('GET', '/site')).body.data.products.find((x) => x.name === 'Wipes').image, `/media/${'a'.repeat(24)}`);
});

test('a video is stored in parts that join up again, and a new version replaces the old one', async () => {
  const file = Buffer.alloc(PART_SIZE + 1000, 'babyjet');
  await storeVideo('demo', Buffer.from('old'));
  await storeVideo('demo', file);
  assert.equal(await VideoPart.countDocuments({ name: 'demo' }), 2);
  const { version, parts, size } = (await call('GET', '/site/video/demo')).body.data;
  const got = await Promise.all(Array.from({ length: parts }, (_, n) => call('GET', `/site/video/demo/${version}/${n}`)));
  assert.equal(size, file.length);
  assert.ok(Buffer.concat(got.map((x) => x.body)).equals(file));
  assert.match(got[0].headers.get('cache-control'), /immutable/);
  for (const path of ['nothing', `demo/${version}/2`, `demo/${version}/x`, 'demo/old/0']) assert.equal((await call('GET', `/site/video/${path}`)).status, 404, path);
});
