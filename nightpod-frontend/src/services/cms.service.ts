import { request } from '@/api/client';
import { UPLOAD_TIMEOUT_MS } from '@/constants';
import type { PickedFile } from '@/lib/upload';
import type { Role, User } from '@/types';
import type { CmsOverview, Content, Entry, Inbox, InboxMessage, InboxStatus, PageContent, Picture } from '@/types/cms';

// Website content, for admins and editors. The backend checks the role and every value.
export const overview = (signal?: AbortSignal): Promise<CmsOverview> => request<CmsOverview>('/cms', { signal });

export const getPage = (key: string, signal?: AbortSignal): Promise<PageContent> => request<PageContent>(`/cms/pages/${key}`, { signal });
export const savePage = (key: string, data: Content): Promise<PageContent> => request<PageContent>(`/cms/pages/${key}`, { method: 'PUT', body: { data } });

export const listEntries = (kind: string, signal?: AbortSignal): Promise<Entry[]> => request<Entry[]>(`/cms/items/${kind}`, { signal });
export const getEntry = (kind: string, id: string, signal?: AbortSignal): Promise<Entry> => request<Entry>(`/cms/items/${kind}/${id}`, { signal });
export const createEntry = (kind: string, data: Content, published: boolean): Promise<Entry> =>
  request<Entry>(`/cms/items/${kind}`, { method: 'POST', body: { data, published } });
export const updateEntry = (kind: string, id: string, body: { data?: Content; published?: boolean }): Promise<Entry> =>
  request<Entry>(`/cms/items/${kind}/${id}`, { method: 'PUT', body });
export const moveEntry = (kind: string, id: string, by: 1 | -1): Promise<null> => request<null>(`/cms/items/${kind}/${id}/move`, { method: 'POST', body: { by } });
export const deleteEntry = (kind: string, id: string): Promise<null> => request<null>(`/cms/items/${kind}/${id}`, { method: 'DELETE' });

export const listPictures = (signal?: AbortSignal): Promise<Picture[]> => request<Picture[]>('/cms/media', { signal });
export const uploadPicture = (file: PickedFile): Promise<Picture> => request<Picture>('/cms/media', { method: 'POST', body: file, timeoutMs: UPLOAD_TIMEOUT_MS });
export const deletePicture = (id: string): Promise<null> => request<null>(`/cms/media/${id}`, { method: 'DELETE' });

// Admins only: these hold personal details.
export const listInbox = (box: Inbox, signal?: AbortSignal): Promise<InboxMessage[]> => request<InboxMessage[]>(`/cms/${box}`, { signal });
export const setInboxStatus = (box: Inbox, id: string, status: InboxStatus): Promise<InboxMessage> =>
  request<InboxMessage>(`/cms/${box}/${id}`, { method: 'PATCH', body: { status } });
export const deleteInbox = (box: Inbox, id: string): Promise<null> => request<null>(`/cms/${box}/${id}`, { method: 'DELETE' });
export const resumeLink = (id: string): Promise<{ path: string }> => request<{ path: string }>(`/cms/applications/${id}/resume-link`, { method: 'POST' });

export const listUsers = (signal?: AbortSignal): Promise<User[]> => request<User[]>('/admin/users', { signal });
export const setUserRole = (id: string, role: Role): Promise<User> => request<User>(`/admin/users/${id}/role`, { method: 'PATCH', body: { role } });
