import { useEffect, useState } from 'react';
import { sponsorsEndpoint } from '@plone-collective/techevent/helpers/sponsors';
import type {
  SponsorBenefit,
  SponsorLevel,
  SponsorsLevels,
} from '@plone-collective/techevent/types/sponsors';
import { fetchJSON } from '../helpers/api';

export interface SponsorsState {
  benefits: SponsorBenefit[];
  levels: SponsorLevel[];
  loading: boolean;
  error: string | null;
}

const EMPTY: SponsorsState = {
  benefits: [],
  levels: [],
  loading: false,
  error: null,
};

/**
 * The sponsor levels and benefits of an event, from its `@sponsors` endpoint.
 *
 * @param eventRoot - The URL of the event root. Nothing is fetched without it.
 * @returns The levels, the benefits, and the loading and error state.
 */
export function useSponsors(eventRoot: string): SponsorsState {
  const [state, setState] = useState<SponsorsState>(EMPTY);

  useEffect(() => {
    if (!eventRoot) {
      setState(EMPTY);
      return undefined;
    }
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, error: null }));
    fetchJSON<SponsorsLevels>(sponsorsEndpoint(eventRoot), controller.signal)
      .then((data) =>
        setState({
          benefits: data.benefits ?? [],
          levels: data.items ?? [],
          loading: false,
          error: null,
        }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setState({
          ...EMPTY,
          error: error instanceof Error ? error.message : String(error),
        });
      });
    return () => controller.abort();
  }, [eventRoot]);

  return state;
}
