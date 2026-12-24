import { translate } from '../../helpers/i18n';

/**
 * The id of a YouTube video, from a short link (`youtu.be/<id>`), a watch
 * link (`watch?v=<id>`), or an embed link (`embed/<id>`).
 *
 * @param url - The address of the video.
 * @returns The id, or an empty string when the address is not a YouTube one.
 */
export function youtubeId(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return '';
  }
  if (parsed.hostname.endsWith('youtu.be')) {
    return parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
  }
  if (parsed.pathname.startsWith('/embed/')) {
    return parsed.pathname.slice('/embed/'.length).split('/')[0] ?? '';
  }
  return parsed.searchParams.get('v') ?? '';
}

export interface VideoProps {
  /** The address of the video. Nothing shows for an address that is not YouTube's. */
  url: string;
}

/**
 * The video of a session, embedded from YouTube. The frame is titled, so it
 * makes sense out of its context.
 *
 * @param props - The address of the video.
 * @returns The embedded video, or nothing.
 */
export function Video({ url }: VideoProps) {
  const id = youtubeId(url);
  if (!id) {
    return null;
  }
  return (
    <div className="video embed">
      <iframe
        src={`https://www.youtube.com/embed/${encodeURIComponent(id)}`}
        title={translate('Video')}
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{ width: '100%', aspectRatio: '16 / 9', border: 0 }}
      />
    </div>
  );
}

export default Video;
