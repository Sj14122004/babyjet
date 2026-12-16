import { API_URL } from '@/config';

const loaded = new Map<string, string>();

async function get(path: string, signal: AbortSignal): Promise<Response> {
  const res = await fetch(`${API_URL}/site/video/${path}`, { signal, priority: 'low' });
  if (!res.ok) throw new Error(`Video request failed: ${res.status}`);
  return res;
}

/**
 * Downloads a video from the database and keeps it in memory for this visit. The browser also keeps the
 * parts on disk, so the next visit does not download them again. One part at a time, because this runs
 * in the background and must not slow the page down.
 */
export async function loadVideo(name: string, signal: AbortSignal): Promise<string> {
  const ready = loaded.get(name);
  if (ready) return ready;
  const { data } = (await (await get(name, signal)).json()) as { data: { version: string; parts: number; mime: string; size: number } };
  const parts: Blob[] = [];
  for (let n = 0; n < data.parts; n++) parts.push(await (await get(`${name}/${data.version}/${n}`, signal)).blob());
  const video = new Blob(parts, { type: data.mime });
  if (video.size !== data.size) throw new Error('The video is incomplete.');
  const url = URL.createObjectURL(video);
  loaded.set(name, url);
  return url;
}
