import { useEffect, useState } from 'react';
import { scheduleEndpoint } from '@plone-collective/techevent/helpers/schedule';
import type {
  DaySchedule,
  ScheduleActionResult,
} from '@plone-collective/techevent/types/schedule';
import { fetchJSON, toAppPaths } from '../helpers/api';

export interface ScheduleState {
  days: DaySchedule[];
  loading: boolean;
  error: string | null;
  /** Whether the answer is there, so that nothing to show means none. */
  settled: boolean;
}

const EMPTY: ScheduleState = {
  days: [],
  loading: false,
  error: null,
  settled: false,
};

/**
 * The days of the schedule of an event, from its `@schedule` endpoint.
 *
 * @param eventRoot - The URL of the event root. Nothing is fetched without it.
 * @param isRootKnown - Whether an empty URL means that there is no event.
 * @param site - The URL of the site, to give app paths in place of its URLs.
 * @returns The days, and the loading and error state.
 */
export function useSchedule(
  eventRoot: string,
  isRootKnown = true,
  site = '',
): ScheduleState {
  const [state, setState] = useState<ScheduleState>(EMPTY);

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
    fetchJSON<ScheduleActionResult>(
      scheduleEndpoint(eventRoot),
      controller.signal,
    )
      .then((data) => toAppPaths(data, site))
      .then((data) =>
        setState({
          days: data.items ?? [],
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
