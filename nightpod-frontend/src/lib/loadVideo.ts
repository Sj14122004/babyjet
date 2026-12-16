import { API_URL } from '@/config';

const loaded = new Map<string, Promise<string>>();

async function get(path: string): Promise<Response> {
  const res = await fetch(`${API_URL}/site/video/${path}`);
  if (!res.ok) throw new Error(`Video request failed: ${res.status}`);
  return res;
}

async function load(name: string): Promise<string> {
  const { data } = (await (await get(name)).json()) as { data: { version: string; parts: number; mime: string; size: number } };
  const parts = await Promise.all(Array.from({ length: data.parts }, async (_, n) => (await get(`${name}/${data.version}/${n}`)).blob()));
  const video = new Blob(parts, { type: data.mime });
  if (video.size !== data.size) throw new Error('The video is incomplete.');
  return URL.createObjectURL(video);
}

/**
 * Downloads a video from the database and keeps it in memory, once per visit. The browser also keeps
 * the parts on disk, so the next visit does not download them again.
 */
export function loadVideo(name: string): Promise<string> {
  let video = loaded.get(name);
  if (!video) {
    video = load(name);
    video.catch(() => loaded.delete(name));
    loaded.set(name, video);
  }
  return video;
}
