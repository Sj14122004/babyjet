/**
 * Starting text for every page. It describes only what the app does today. Anything we do not know
 * (address, team, partners, reviews) is left empty, and the website hides what is empty.
 */
const PAGES = {
  site: {
    announcement: '', announcementLink: '', footerText: 'Baby supplies from your local shop, day or night.',
    email: '', phone: '', whatsapp: '', address: '', hours: '', mapLink: '', instagram: '', facebook: '', linkedin: '', youtube: '', x: '',
  },
  home: {
    heroTitle: 'Baby essentials, delivered day or night',
    heroText: 'Formula, diapers, wipes and more from your local shop. Send a request, and the shop checks its stock before it confirms.',
    heroImage: '',
    stepsTitle: 'How it works',
    steps: [
      { title: 'Choose what you need', text: 'See prices and what is in stock, then add items to your cart.' },
      { title: 'Send your request', text: 'Pick delivery or pickup. You can cancel until the shop confirms.' },
      { title: 'Follow it to your door', text: 'The shop checks its stock and confirms. You see each step, from packing to delivered.' },
    ],
    pointsTitle: 'Made for parents in a hurry',
    points: [
      { icon: 'time-outline', title: 'Day or night', text: 'Babies do not keep shop hours. Send a request at any time.' },
      { icon: 'checkmark-circle-outline', title: 'Stock checked first', text: 'A person at the shop checks every request before confirming it.' },
      { icon: 'cash-outline', title: 'Clear prices', text: 'You see the price of each item and the total before you send anything.' },
      { icon: 'storefront-outline', title: 'Your local shop', text: 'Your supplies come from a shop near you. Have them delivered or pick them up.' },
    ],
    visionTitle: 'No parent should have to search for an open shop',
    visionText: 'We want getting baby supplies to take a minute, at any hour, so you can stay with your baby.',
    video: '',
    closingTitle: 'Running low on something?',
    closingText: 'Create a free account and send your first request.',
  },
  about: {
    title: 'About BabyJet',
    intro: 'BabyJet connects parents with a local shop for the things a baby cannot wait for.',
    image: '',
    story: 'Running out of formula or diapers never happens at a good time. The shop may be closed, or you may be alone with a baby who has just fallen asleep.\n\nBabyJet began with that problem. Parents choose what they need on their phone or laptop. The shop checks its shelves, confirms, and gets it ready for delivery or pickup.\n\nWe sell baby supplies. We are not a medical service, so please ask a doctor about your baby’s health.',
    mission: 'To get everyday baby supplies to parents quickly and honestly, whatever the time.',
    vision: 'A neighbourhood where no parent has to leave a baby to look for an open shop.',
    values: [
      { icon: 'shield-checkmark-outline', title: 'Honest about stock', text: 'We confirm only after the shop has checked.' },
      { icon: 'heart-outline', title: 'Kind to tired people', text: 'Few steps, plain words and no surprises.' },
      { icon: 'storefront-outline', title: 'Local first', text: 'We work with shops in the neighbourhood.' },
    ],
  },
  services: {
    title: 'Services and products',
    intro: 'What BabyJet can do for you, and what is on the shelf now.',
    productsTitle: 'Products',
    productsText: 'Prices and stock come straight from the shop.',
  },
  blog: { title: 'Blog and news', intro: 'Practical reading for parents, and news from BabyJet.' },
  careers: {
    title: 'Careers',
    intro: 'Help parents get what they need, when they need it.',
    body: 'We are a small team. When we have an opening or an internship, you will find it here.\n\nNothing that suits you? Send us your details anyway and tell us what you are good at.',
    openApplications: true,
  },
  contact: {
    title: 'Contact us',
    intro: 'Ask a question, suggest a product or tell us what went wrong.',
    supportText: 'If your message is about a request you have sent, include the request number from the Requests page.',
  },
  clients: {
    title: 'Clients and partners',
    intro: 'The shops and companies we work with.',
    inviteTitle: 'Work with BabyJet',
    inviteText: 'Do you run a shop, make baby products or want to work together? Tell us about your business.',
  },
  testimonials: { title: 'Reviews', intro: 'What parents say about BabyJet.' },
  faqs: { title: 'Questions and answers', intro: 'Can’t find your answer? Send us a message.' },
  privacy: {
    title: 'Privacy policy',
    updated: '2026-12-16',
    body: `This policy explains what information BabyJet collects, why we need it and what you can ask us to do with it.

## What we collect
- Account: your name, email address, phone number if you give it, and your password. We store the password only in scrambled (hashed) form.
- Requests: the items you ask for, your delivery address, contact phone and any notes for the shop.
- Messages: what you write in our contact form, with your name, email and phone number.
- Job applications: your contact details, your message and the CV you upload.
- Spam protection: a scrambled code made from your internet address when you send a form. We do not store the address itself.

## What stays on your device
Your cart, saved addresses and display settings are kept on your phone or in your browser. A delivery address reaches us only when you send a request. Signing in uses one necessary cookie or token to keep you signed in.

## How we use it
- To check, prepare and deliver your requests.
- To contact you about a request, message or application.
- To keep the service safe and prevent misuse.

We do not sell your personal information.

## Who can see it
Authorised BabyJet and shop staff can see the details they need to handle your request. Our website and database run on the servers of hosting companies that process the data for us. We may also share information when the law requires it.

## How long we keep it
We keep information for as long as it is needed for the purposes above or as the law requires.

## Your choices
You can ask to see, correct or delete your personal information. Use the Contact us page and tell us which email address your account uses.

## Children
BabyJet is for parents and other adults. Children should not create accounts.

## Changes
When we change this policy, we update the date at the top of this page.`,
  },
  terms: {
    title: 'Terms of service',
    updated: '2026-12-16',
    body: `These terms apply when you use the BabyJet website or app. If you do not agree with them, please do not use BabyJet.

## Your account
You must be an adult to create an account. Give correct details and keep your password private. Tell us if you think someone else has used your account.

## Requests
- Sending a request does not confirm an order. The shop checks its stock first, then confirms or declines.
- You can cancel a request until the shop confirms it.
- The shop may decline a request, for example when an item is out of stock or the address is too far away.

## Prices
Prices are shown in Indian rupees. The total you see before you send a request is based on the prices at that moment. If something has to change, the shop will contact you first.

## Delivery and pickup
Delivery times depend on the shop, the distance and the time of day. Please give a correct address and a phone number we can reach.

## Products
Pictures may be illustrative, and packaging can differ. Read the label, age guidance and warnings on every product before you use it. If an item is damaged, expired or not what you asked for, contact us as soon as you can.

## Not medical advice
BabyJet sells supplies. Nothing on the website or in the app is medical advice. Ask a doctor about your baby’s health and feeding. In an emergency in India, call 112.

## Fair use
Do not misuse BabyJet, try to break into it, send false requests or upload harmful files. We may close accounts that do.

## Changes
We may update these terms. The date at the top shows the latest version.

## Questions
Use the Contact us page to ask about these terms.`,
  },
};

/** Added once by src/seed-content.js when a list is still empty. */
const ITEMS = {
  service: [
    { title: 'Home delivery', icon: 'bicycle-outline', summary: 'Send a request, and the shop brings your supplies to the address you choose.', details: '- Save more than one address, such as home and work\n- Add a landmark or a note for the shop\n- Follow each step in the app' },
    { title: 'Shop pickup', icon: 'storefront-outline', summary: 'Already on your way? Choose pickup and collect your items from the shop.', details: '- The shop confirms your request after checking its stock\n- See in the app when your items are being packed' },
    { title: 'Request tracking', icon: 'notifications-outline', summary: 'See where your request is, from waiting for confirmation to delivered.', details: '- Every step is shown with its time\n- Turn on order alerts in your account' },
  ],
  faq: [
    { topic: 'Requests', question: 'Is my order confirmed when I send a request?', answer: 'Not yet. The shop checks its stock first and then confirms or declines. You can see the status on the Requests page.' },
    { topic: 'Requests', question: 'Can I cancel a request?', answer: 'Yes, until the shop confirms it. Open the request and choose Cancel request. After that, contact the shop.' },
    { topic: 'Requests', question: 'Can I send a request at night?', answer: 'Yes. You can send a request at any time of day or night. The shop confirms it after checking its stock.' },
    { topic: 'Delivery and payment', question: 'Can I pick up my items instead of having them delivered?', answer: 'Yes. Choose Pickup when you review your request.' },
    { topic: 'Delivery and payment', question: 'Can I pay online?', answer: 'Not in the app at the moment. When the shop confirms your request, it can tell you how to pay.' },
    { topic: 'Products', question: 'Can you tell me which formula is right for my baby?', answer: 'No. We can tell you what is in stock, but not what is right for your baby. Please ask your doctor.' },
    { topic: 'Account', question: 'I forgot my password. What should I do?', answer: 'Send us a message from the Contact us page with the email address of your account, and we will help you.' },
  ],
  post: [
    {
      title: 'How a BabyJet request works', category: 'Company news', author: 'BabyJet', date: '2026-12-16',
      summary: 'What happens between tapping Send request and getting your supplies.',
      body: 'A BabyJet request is a question to your local shop: can you get these items to me? Here is what happens next.\n\n## Waiting for confirmation\nYour request reaches the shop with your items, address and notes. You can still cancel at this point.\n\n## Confirmed\nSomeone at the shop has checked the shelves and said yes. If an item is not available, the shop declines the request.\n\n## Packing and on the way\nThe shop packs your items and hands them over for delivery.\n\n## Delivered\nThe request moves to your previous requests, where you can look back at what you bought.',
    },
    {
      title: 'A simple checklist for your baby supplies shelf', category: 'Article', author: 'BabyJet', date: '2026-12-16',
      summary: 'A quick weekly look at five things can save you a late search for an open shop.',
      body: 'Most parents run out of the same few things. A quick look once a week helps you notice before the last one is gone.\n\n## Check these once a week\n- Diapers: count what is left and compare it with what you use in a day.\n- Wipes: keep one unopened pack.\n- Formula, if you use it: check the amount left and the expiry date.\n- Bottles and teats: look for cracks or wear.\n- Spoons and cups: replace anything damaged.\n\n## Before you buy\nCheck the size or age on the pack. Babies outgrow sizes quickly, so a big stock is not always a saving.\n\nThis list is about shopping, not medical advice. For questions about feeding or health, ask your doctor.',
    },
  ],
};

module.exports = { PAGES, ITEMS };
