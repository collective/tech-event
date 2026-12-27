import React from 'react';
import { useIntl } from 'react-intl';
import messages from '@plone-collective/volto-techevent/messages';

interface SponsorsStatusProps {
  loading: boolean;
  error: string | null;
}

/**
 * What a sponsor block says while the sponsors load, and when they don't. The
 * reason goes to the console, as it means nothing to a visitor.
 */
const SponsorsStatus: React.FC<SponsorsStatusProps> = ({ loading, error }) => {
  const intl = useIntl();
  React.useEffect(() => {
    // eslint-disable-next-line no-console
    if (error) console.error(`The sponsors did not load: ${error}`);
  }, [error]);
  if (!loading && !error) return null;
  return (
    <p className="sponsorsStatus" role="status">
      {intl.formatMessage(
        loading ? messages.loadingSponsors : messages.sponsorsError,
      )}
    </p>
  );
};

export default SponsorsStatus;
