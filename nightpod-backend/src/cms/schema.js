/**
 * Every field the admin can edit on the website. The API validates against this list and the admin
 * panel builds its forms from it, so a new field only has to be added here (and shown on a page).
 *
 * Field types: text, multiline, rich (simple markup), link, url, email, phone, image, video,
 * number, date, bool, select, list.
 */
const ICONS = [
  ['time-outline', 'Clock'], ['flash-outline', 'Fast'], ['checkmark-circle-outline', 'Tick'], ['shield-checkmark-outline', 'Shield'],
  ['heart-outline', 'Heart'], ['bicycle-outline', 'Delivery'], ['storefront-outline', 'Shop'], ['bag-handle-outline', 'Bag'],
  ['cube-outline', 'Box'], ['cash-outline', 'Price'], ['call-outline', 'Phone'], ['chatbubbles-outline', 'Chat'],
  ['location-outline', 'Location'], ['happy-outline', 'Smile'], ['star-outline', 'Star'], ['notifications-outline', 'Bell'],
].map(([value, label]) => ({ value, label }));

const t = (key, label, max, more = {}) => ({ key, label, type: 'text', max, ...more });
const m = (key, label, max, more = {}) => ({ key, label, type: 'multiline', max, ...more });
const rich = (key, label, more = {}) => ({
  key, label, type: 'rich', max: 30000,
  hint: 'Leave an empty line between paragraphs. Start a line with "## " for a heading or "- " for a bullet point.', ...more,
});
const image = (key, label, more = {}) => ({ key, label, type: 'image', ...more });
const intro = [t('title', 'Page heading', 120, { required: true }), m('intro', 'Introduction', 600)];
const iconList = (key, label, max) => ({
  key, label, type: 'list', max, itemLabel: 'point',
  fields: [{ key: 'icon', label: 'Icon', type: 'select', options: ICONS, required: true }, t('title', 'Title', 80, { required: true }), m('text', 'Text', 300)],
});

const PAGES = {
  site: {
    label: 'Company details', icon: 'business-outline', path: '/', group: 'General',
    description: 'Announcement bar, contact details and social links used across the website.',
    fields: [
      t('announcement', 'Announcement bar', 160, { hint: 'Shown at the top of every page. Leave empty to hide it.' }),
      { key: 'announcementLink', label: 'Announcement link', type: 'link' },
      m('footerText', 'Footer text', 300),
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone', label: 'Phone', type: 'phone' },
      { key: 'whatsapp', label: 'WhatsApp number', type: 'phone', hint: 'With country code, for example +91 98765 43210' },
      m('address', 'Business address', 300),
      m('hours', 'Opening hours', 300),
      { key: 'mapLink', label: 'Google Maps link', type: 'url' },
      { key: 'instagram', label: 'Instagram link', type: 'url' },
      { key: 'facebook', label: 'Facebook link', type: 'url' },
      { key: 'linkedin', label: 'LinkedIn link', type: 'url' },
      { key: 'youtube', label: 'YouTube link', type: 'url' },
      { key: 'x', label: 'X (Twitter) link', type: 'url' },
    ],
  },
  home: {
    label: 'Home page', icon: 'home-outline', path: '/', group: 'Pages',
    description: 'The first page visitors see.',
    fields: [
      t('heroTitle', 'Main heading', 120, { required: true }),
      m('heroText', 'Text under the heading', 400),
      image('heroImage', 'Main picture', { hint: 'Leave empty to show the BabyJet photo.' }),
      t('stepsTitle', 'Steps heading', 120),
      { key: 'steps', label: 'How it works steps', type: 'list', max: 6, itemLabel: 'step', fields: [t('title', 'Title', 80, { required: true }), m('text', 'Text', 300)] },
      t('pointsTitle', 'Selling points heading', 120),
      iconList('points', 'Selling points', 9),
      t('visionTitle', 'Vision heading', 120),
      m('visionText', 'Vision text', 600),
      { key: 'video', label: 'Video', type: 'video' },
      t('closingTitle', 'Closing heading', 120),
      m('closingText', 'Closing text', 300),
    ],
  },
  about: {
    label: 'About us', icon: 'information-circle-outline', path: '/about', group: 'Pages',
    description: 'Background, mission, vision and values. Team and journey have their own lists.',
    fields: [
      ...intro, image('image', 'Picture'), rich('story', 'Company background'),
      m('mission', 'Mission', 600), m('vision', 'Vision', 600), iconList('values', 'Values', 9),
    ],
  },
  services: {
    label: 'Services and products', icon: 'grid-outline', path: '/services', group: 'Pages',
    description: 'Headings for this page. Products come from Inventory.',
    fields: [...intro, t('productsTitle', 'Products heading', 120), m('productsText', 'Products text', 400)],
  },
  blog: { label: 'Blog', icon: 'newspaper-outline', path: '/blog', group: 'Pages', description: 'Heading for the blog page.', fields: intro },
  careers: {
    label: 'Careers', icon: 'briefcase-outline', path: '/careers', group: 'Pages', description: 'Heading and text for the careers page.',
    fields: [...intro, rich('body', 'Working with us'), { key: 'openApplications', label: 'Accept applications without an opening', type: 'bool' }],
  },
  contact: { label: 'Contact us', icon: 'mail-outline', path: '/contact', group: 'Pages', description: 'Heading and text. Phone, email and address are in Company details.', fields: [...intro, m('supportText', 'Customer support information', 600)] },
  clients: { label: 'Clients and partners', icon: 'people-outline', path: '/clients', group: 'Pages', description: 'Heading and invitation for the partners page.', fields: [...intro, t('inviteTitle', 'Invitation heading', 120), m('inviteText', 'Invitation text', 600)] },
  testimonials: { label: 'Reviews', icon: 'star-outline', path: '/testimonials', group: 'Pages', description: 'Heading for the reviews page.', fields: intro },
  faqs: { label: 'FAQs', icon: 'help-circle-outline', path: '/faqs', group: 'Pages', description: 'Heading for the questions page.', fields: intro },
  privacy: { label: 'Privacy policy', icon: 'lock-closed-outline', path: '/privacy', group: 'Legal', description: 'How you use customer information.', fields: [t('title', 'Page heading', 120, { required: true }), { key: 'updated', label: 'Last updated', type: 'date' }, rich('body', 'Policy', { required: true })] },
  terms: { label: 'Terms of service', icon: 'document-text-outline', path: '/terms', group: 'Legal', description: 'The rules for using BabyJet.', fields: [t('title', 'Page heading', 120, { required: true }), { key: 'updated', label: 'Last updated', type: 'date' }, rich('body', 'Terms', { required: true })] },
};

const POST_CATEGORIES = ['Article', 'Industry update', 'Company news', 'Announcement'];
const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
const same = (list) => list.map((v) => ({ value: v, label: v }));

/** `title` names the field shown in lists. `slug` gives each entry its own web address. */
const KINDS = {
  service: {
    label: 'Services', one: 'service', icon: 'sparkles-outline', title: 'title',
    fields: [t('title', 'Name', 100, { required: true }), { key: 'icon', label: 'Icon', type: 'select', options: ICONS }, m('summary', 'Short description', 300, { required: true }), rich('details', 'Details'), t('price', 'Price', 60, { hint: 'Optional, for example "From ₹49" or "Free"' }), image('image', 'Picture')],
  },
  post: {
    label: 'Blog articles and news', one: 'article', icon: 'newspaper-outline', title: 'title', slug: true,
    fields: [t('title', 'Title', 140, { required: true }), { key: 'category', label: 'Category', type: 'select', options: same(POST_CATEGORIES), required: true }, m('summary', 'Summary', 300, { required: true }), image('image', 'Cover picture'), { key: 'video', label: 'Video', type: 'video' }, rich('body', 'Article', { required: true }), t('author', 'Author', 80), { key: 'date', label: 'Date', type: 'date', required: true }],
  },
  job: {
    label: 'Job openings', one: 'job opening', icon: 'briefcase-outline', title: 'title', slug: true,
    fields: [t('title', 'Job title', 120, { required: true }), { key: 'type', label: 'Type', type: 'select', options: same(JOB_TYPES), required: true }, t('location', 'Location', 100, { required: true }), t('pay', 'Pay', 100), m('summary', 'Summary', 300, { required: true }), rich('body', 'Job description', { required: true }), { key: 'closes', label: 'Last date to apply', type: 'date', hint: 'Optional. The opening stops taking applications after this day.' }],
  },
  client: {
    label: 'Clients and partners', one: 'client or partner', icon: 'people-outline', title: 'name',
    fields: [t('name', 'Name', 100, { required: true }), { key: 'type', label: 'Type', type: 'select', options: same(['Client', 'Partner', 'Alliance']), required: true }, image('logo', 'Logo'), m('text', 'About the collaboration', 400), { key: 'link', label: 'Website', type: 'url' }],
  },
  testimonial: {
    label: 'Reviews and success stories', one: 'review', icon: 'star-outline', title: 'name',
    fields: [t('name', 'Customer name', 80, { required: true, hint: 'Publish real reviews only, with the customer’s permission.' }), t('role', 'Detail', 100, { hint: 'For example "Mother of two, Pune"' }), { key: 'rating', label: 'Rating out of 5', type: 'number', min: 1, maxValue: 5 }, m('quote', 'Review', 800, { required: true }), image('photo', 'Photo')],
  },
  faq: {
    label: 'Questions and answers', one: 'question', icon: 'help-circle-outline', title: 'question',
    fields: [t('question', 'Question', 200, { required: true }), m('answer', 'Answer', 2000, { required: true }), t('topic', 'Topic', 60, { hint: 'Questions with the same topic are shown together.' })],
  },
  team: {
    label: 'Team members', one: 'team member', icon: 'person-outline', title: 'name',
    fields: [t('name', 'Name', 80, { required: true }), t('role', 'Job title', 100, { required: true }), image('photo', 'Photo'), m('bio', 'About', 500), { key: 'link', label: 'LinkedIn link', type: 'url' }],
  },
  milestone: {
    label: 'Journey and achievements', one: 'milestone', icon: 'flag-outline', title: 'title',
    fields: [t('when', 'When', 40, { required: true, hint: 'For example "2026" or "March 2026"' }), t('title', 'Title', 120, { required: true }), m('text', 'Text', 500)],
  },
};

module.exports = { PAGES, KINDS };
