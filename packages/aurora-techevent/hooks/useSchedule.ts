import { useEffect, useState } from 'react';
import { scheduleEndpoint } from '@plone-collective/techevent/helpers/schedule';
import type {
  DaySchedule,
  ScheduleActionResult,
} from '@plone-collective/techevent/types/schedule';
import { fetchJSON } from '../helpers/api';

export interface ScheduleState {
  days: DaySchedule[];
  loading: boolean;
  error: string | null;
}

const EMPTY: ScheduleState = {
  days: [],
  loading: false,
  error: null,
};

/**
 * The days of the schedule of an event, from its `@schedule` endpoint.
 *
 * @param eventRoot - The URL of the event root. Nothing is fetched without it.
 * @returns The days, and the loading and error state.
 */
export function useSchedule(eventRoot: string): ScheduleState {
  const [state, setState] = useState<ScheduleState>(EMPTY);

  useEffect(() => {
    if (!eventRoot) {
      setState(EMPTY);
      return undefined;
    }
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, error: null }));
    fetchJSON<ScheduleActionResult>(
      scheduleEndpoint(eventRoot),
      controller.signal,
    )
      .then((data) =>
        setState({ days: data.items ?? [], loading: false, error: null }),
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
