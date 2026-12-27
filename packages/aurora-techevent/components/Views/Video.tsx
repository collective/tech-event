import { youtubeId } from '@plone-collective/techevent/helpers/sessions';
import { translate } from '../../helpers/i18n';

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
