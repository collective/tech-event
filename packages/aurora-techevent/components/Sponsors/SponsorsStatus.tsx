import { useEffect } from 'react';
import { translate } from '../../helpers/i18n';

export interface SponsorsStatusProps {
  loading: boolean;
  error: string | null;
}

/**
 * What a sponsor block says while the sponsors load, and when they don't. The
 * reason goes to the console, as it means nothing to a visitor.
 */
export function SponsorsStatus({ loading, error }: SponsorsStatusProps) {
  useEffect(() => {
    if (error) console.error(`The sponsors did not load: ${error}`);
  }, [error]);
  if (!loading && !error) return null;
  return (
    <p className="sponsorsStatus" role="status">
      {loading
        ? translate('Loading sponsors…')
        : translate('The sponsors can’t be shown right now.')}
    </p>
  );
}

export default SponsorsStatus;
