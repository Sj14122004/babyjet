import type { Category } from './index';

// Mirrors nightpod-backend/src/cms/schema.js, where every field is defined and checked.

export interface IconPoint { icon: string; title: string; text: string }

export interface SitePages {
  site: {
    announcement: string; announcementLink: string; footerText: string; email: string; phone: string; whatsapp: string; address: string;
    hours: string; mapLink: string; instagram: string; facebook: string; linkedin: string; youtube: string; x: string;
  };
  home: {
    heroTitle: string; heroText: string; heroImage: string; stepsTitle: string; steps: { title: string; text: string }[]; pointsTitle: string;
    points: IconPoint[]; visionTitle: string; visionText: string; video: string; closingTitle: string; closingText: string;
  };
  about: { title: string; intro: string; image: string; story: string; mission: string; vision: string; values: IconPoint[] };
  services: { title: string; intro: string; productsTitle: string; productsText: string };
  blog: { title: string; intro: string };
  careers: { title: string; intro: string; body: string; openApplications: boolean };
  contact: { title: string; intro: string; supportText: string };
  clients: { title: string; intro: string; inviteTitle: string; inviteText: string };
  testimonials: { title: string; intro: string };
  faqs: { title: string; intro: string };
  privacy: { title: string; updated: string; body: string };
  terms: { title: string; updated: string; body: string };
}

export interface Service { id: string; title: string; icon: string; summary: string; details: string; price: string; image: string }
export interface PostSummary { id: string; slug: string; title: string; category: string; summary: string; image: string; video: string; author: string; date: string }
export interface Post extends PostSummary { body: string }
export interface Job { id: string; slug: string; title: string; type: string; location: string; pay: string; summary: string; body: string; closes: string }
export interface Client { id: string; name: string; type: string; logo: string; text: string; link: string }
export interface Testimonial { id: string; name: string; role: string; rating: number | null; quote: string; photo: string }
export interface Faq { id: string; question: string; answer: string; topic: string }
export interface TeamMember { id: string; name: string; role: string; photo: string; bio: string; link: string }
export interface Milestone { id: string; when: string; title: string; text: string }

export interface SiteProduct {
  id: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  image: string;
  ageSuitability: string;
  inStock: boolean;
}

export interface SiteData {
  pages: SitePages;
  items: {
    service: Service[]; post: PostSummary[]; job: Job[]; client: Client[]; testimonial: Testimonial[]; faq: Faq[]; team: TeamMember[]; milestone: Milestone[];
  };
  products: SiteProduct[];
  topics: string[];
}

export type FieldType = 'text' | 'multiline' | 'rich' | 'link' | 'url' | 'email' | 'phone' | 'image' | 'video' | 'number' | 'date' | 'bool' | 'select' | 'list';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  max?: number;
  min?: number;
  maxValue?: number;
  options?: { value: string; label: string }[];
  fields?: Field[];
  itemLabel?: string;
}

export type Content = Record<string, unknown>;

export interface PageDef { label: string; icon: string; path: string; group: string; description: string; fields: Field[] }
export interface KindDef { label: string; one: string; icon: string; title: string; slug?: boolean; fields: Field[] }

export interface CmsOverview {
  pages: Record<string, PageDef>;
  kinds: Record<string, KindDef>;
  counts: Record<string, { total: number; live: number }>;
  inbox: { enquiries: number; applications: number };
}

export interface PageContent { key: string; data: Content; updatedBy: string; updatedAt: string | null }
export interface Entry { id: string; kind: string; slug?: string; published: boolean; order: number; data: Content; updatedBy: string; updatedAt: string }
export interface Picture { id: string; url: string; name: string; size: number; createdAt: string; uploadedBy: string }

export type Inbox = 'enquiries' | 'applications';
export const INBOX_STATUSES = ['new', 'in progress', 'done'] as const;
export type InboxStatus = (typeof INBOX_STATUSES)[number];
export interface InboxMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  subject: string;
  status: InboxStatus;
  createdAt: string;
  link?: string;
  resumeName?: string;
}
