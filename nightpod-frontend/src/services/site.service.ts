import { request } from '@/api/client';
import { UPLOAD_TIMEOUT_MS } from '@/constants';
import type { PickedFile } from '@/lib/upload';
import type { Post, SiteData } from '@/types/cms';

// The public website. None of these calls need a sign-in.
export const getSite = (signal?: AbortSignal): Promise<SiteData> => request<SiteData>('/site', { signal });
export const getPost = (slug: string, signal?: AbortSignal): Promise<Post> => request<Post>(`/site/posts/${encodeURIComponent(slug)}`, { signal });

interface Person {
  name: string;
  email: string;
  phone: string;
  message: string;
  /** Stays empty for people; see FormTrap. */
  website: string;
}

export const sendEnquiry = (body: Person & { topic: string }): Promise<null> => request<null>('/site/enquiries', { method: 'POST', body });

export const sendApplication = (body: Person & { jobId: string; link: string; resume: PickedFile }): Promise<null> =>
  request<null>('/site/applications', { method: 'POST', body, timeoutMs: UPLOAD_TIMEOUT_MS });
