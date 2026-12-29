import { useEffect, useState } from 'react';
import { sponsorsEndpoint } from '@plone-collective/techevent/helpers/sponsors';
import type {
  SponsorBenefit,
  SponsorLevel,
  SponsorsLevels,
} from '@plone-collective/techevent/types/sponsors';
import { fetchJSON, toAppPaths } from '../helpers/api';

export interface SponsorsState {
  benefits: SponsorBenefit[];
  levels: SponsorLevel[];
  loading: boolean;
  error: string | null;
  /** Whether the answer is there, so that nothing to show means none. */
  settled: boolean;
}

const EMPTY: SponsorsState = {
  benefits: [],
  levels: [],
  loading: false,
  error: null,
  settled: false,
};

/**
 * The sponsor levels and benefits of an event, from its `@sponsors` endpoint.
 *
 * @param eventRoot - The URL of the event root. Nothing is fetched without it.
 * @param isRootKnown - Whether an empty URL means that there is no event.
 * @param site - The URL of the site, to give app paths in place of its URLs.
 * @returns The levels, the benefits, and the loading and error state.
 */
export function useSponsors(
  eventRoot: string,
  isRootKnown = true,
  site = '',
): SponsorsState {
  const [state, setState] = useState<SponsorsState>(EMPTY);

  useEffect(() => {
    if (!eventRoot) {
      setState(EMPTY);
      return undefined;
    }
    const controller = new AbortController();
    setState((previous) => ({
      ...previous,
      loading: true,
      error: null,
      settled: false,
    }));
    fetchJSON<SponsorsLevels>(sponsorsEndpoint(eventRoot), controller.signal)
      .then((data) => toAppPaths(data, site))
      .then((data) =>
        setState({
          benefits: data.benefits ?? [],
          levels: data.items ?? [],
          loading: false,
          error: null,
          settled: true,
        }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setState({
          ...EMPTY,
          settled: true,
          error: error instanceof Error ? error.message : String(error),
        });
      });
    return () => controller.abort();
  }, [eventRoot, site]);

  return eventRoot ? state : { ...EMPTY, settled: isRootKnown };
}
