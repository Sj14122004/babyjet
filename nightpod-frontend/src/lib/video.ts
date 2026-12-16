/** The player address for a YouTube or Vimeo link, or null. Nothing else may be embedded. Mirrors parseVideo in the backend. */
export function videoEmbedUrl(link: string): string | null {
  const yt = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/.exec(link);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = /^https:\/\/(?:www\.)?vimeo\.com\/(\d{6,12})(?:[?#/].*)?$/.exec(link);
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}?dnt=1` : null;
}
