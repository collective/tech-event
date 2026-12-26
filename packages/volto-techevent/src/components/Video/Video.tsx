import React from 'react';
import { Container } from '@plone/components';
import { Embed } from 'semantic-ui-react';
import { youtubeId } from '@plone-collective/techevent/helpers/sessions';

interface VideoProps {
  url: string;
}

/**
 * Video component.
 * @function Video
 * @param url - Video URL
 * @returns Markup of the component.
 */
const Video: React.FC<VideoProps> = ({ url }) => {
  // Only support YouTube links for now
  const videoSource = 'youtube';
  const videoId = youtubeId(url);
  if (!videoId) return null;
  return (
    <Container className="video embed">
      <Embed
        id={videoId}
        source={videoSource}
        icon="play"
        defaultActive
        autoplay={false}
      />
    </Container>
  );
};

export default Video;
